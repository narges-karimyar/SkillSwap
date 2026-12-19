import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true, trim: true, maxlength: 10000 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "CourseCategory", default: null, index: true },
  thumbnail: { type: String, default: "", maxlength: 2048 },
  price: { type: Number, default: 0, min: 0, max: 100000 },
  currency: { type: String, default: "USD", uppercase: true, minlength: 3, maxlength: 3 },
  courseType: { type: String, enum: ["recorded", "live"], required: true, index: true },
  status: { type: String, enum: ["draft", "pending_review", "published", "archived", "rejected"], default: "draft", index: true },
  viewCount: { type: Number, default: 0, min: 0 },
  moderationFeedback: { type: String, default: "", maxlength: 2000 },
  lessons: [{ title: { type: String, required: true, maxlength: 160 }, description: { type: String, default: "", maxlength: 2000 }, contentUrl: { type: String, default: "", maxlength: 2048 }, preview: { type: Boolean, default: false }, order: { type: Number, default: 0 } }],
  quizzes: [{ title: { type: String, required: true, maxlength: 160 }, questions: [{ prompt: { type: String, required: true, maxlength: 1000 }, options: [{ type: String, maxlength: 500 }], answerIndex: { type: Number, min: 0 } }] }],
  assignments: [{ title: { type: String, required: true, maxlength: 160 }, instructions: { type: String, default: "", maxlength: 5000 } }],
  publishedAt: { type: Date, default: null },
}, { timestamps: true });

courseSchema.index({ status: 1, category: 1, courseType: 1, price: 1 });
courseSchema.index({ title: "text", description: "text" });
export default mongoose.model("Course", courseSchema);
