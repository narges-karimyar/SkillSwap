import mongoose from "mongoose";
import Course from "../models/course.js";
import CourseEnrollment from "../models/courseEnrollment.js";
import Transaction from "../models/transaction.js";
import User from "../models/user.js";
import InstructorApplication from "../models/instructorApplication.js";

function toCents(amount) {
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) throw new Error("Payment amount must be a positive number.");
  return Math.round(Number(amount) * 100);
}

/** Call only from a payment-provider webhook after validating its signature and successful charge. */
export async function recordVerifiedCoursePayment({ provider, providerReference, studentId, courseId, totalAmount, currency }) {
  if (!provider || !providerReference || !studentId || !courseId) throw new Error("Verified provider, reference, student, and course are required.");
  const cents = toCents(totalAmount);
  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const existing = await Transaction.findOne({ providerReference }).session(session);
      if (existing) { result = existing; return; }
      const course = await Course.findOne({ _id: courseId, status: "published" }).session(session);
      if (!course || course.price <= 0) throw new Error("A published paid course is required.");
      const student = await User.findOne({ _id: studentId, suspendedAt: null }).session(session);
      const instructor = await User.findOne({ _id: course.instructor, suspendedAt: null, memberStatus: "pro", instructorStatus: "approved" }).session(session);
      const approvedAgreement = await InstructorApplication.exists({ user: course.instructor, status: "approved", commissionAgreement: true }).session(session);
      if (!student || !instructor || !approvedAgreement) throw new Error("The student or approved Pro Instructor account is unavailable.");
      if (course.currency !== String(currency || "").toUpperCase()) throw new Error("Payment currency does not match the course currency.");
      if (toCents(course.price) !== cents) throw new Error("Payment amount does not match the published course price.");
      if (String(course.instructor) === String(studentId)) throw new Error("Instructors cannot purchase their own courses.");
      const instructorCents = Math.round(cents * 0.8);
      const transaction = await Transaction.create([{
        provider,
        providerReference,
        student: studentId,
        instructor: course.instructor,
        course: course._id,
        totalAmount: cents / 100,
        instructorAmount: instructorCents / 100,
        platformCommission: (cents - instructorCents) / 100,
        currency: course.currency,
        paymentStatus: "succeeded",
      }], { session });
      await CourseEnrollment.updateOne({ student: studentId, course: course._id }, { $set: { paymentStatus: "paid" }, $setOnInsert: { progress: 0, completedLessons: [], enrolledAt: new Date() } }, { upsert: true, session });
      result = transaction[0];
    });
  } finally {
    await session.endSession();
  }
  return result;
}

/** Apply a provider-verified refund once; partial refunds reduce the platform and instructor ledger amounts proportionally. */
export async function recordVerifiedRefund({ providerReference, refundReference, refundAmount }) {
  if (!refundReference) throw new Error("A unique provider refund reference is required.");
  const refundCents = toCents(refundAmount);
  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const transaction = await Transaction.findOne({ providerReference }).session(session);
      if (!transaction || !["succeeded", "refunded"].includes(transaction.paymentStatus)) throw new Error("A successful transaction is required to refund.");
      if (transaction.refundEvents.some((refund) => refund.refundReference === refundReference)) { result = transaction; return; }
      const totalCents = Math.round(transaction.totalAmount * 100);
      const previousRefundCents = Math.round(transaction.refundedAmount * 100);
      if (previousRefundCents + refundCents > totalCents) throw new Error("Refund exceeds the amount originally paid.");
      transaction.refundedAmount = (previousRefundCents + refundCents) / 100;
      transaction.refundEvents.push({ refundReference, amount: refundCents / 100 });
      const ratio = (totalCents - previousRefundCents - refundCents) / totalCents;
      const instructorCents = Math.round(Math.round(transaction.totalAmount * 100 * 0.8) * ratio);
      transaction.instructorAmount = instructorCents / 100;
      transaction.platformCommission = (totalCents - previousRefundCents - refundCents - instructorCents) / 100;
      transaction.paymentStatus = previousRefundCents + refundCents === totalCents ? "refunded" : "succeeded";
      await transaction.save({ session });
      if (transaction.paymentStatus === "refunded") await CourseEnrollment.updateOne({ student: transaction.student, course: transaction.course }, { $set: { paymentStatus: "refunded" } }, { session });
      result = transaction;
    });
  } finally {
    await session.endSession();
  }
  return result;
}
