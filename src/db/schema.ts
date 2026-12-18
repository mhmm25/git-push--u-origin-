import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  bigserial,
  index,
} from "drizzle-orm/pg-core";

/**
 * منصة يامال العز — كل صف في هذا الجدول يمثل "نسخة" مستقلة من المبادرة
 * تابعة لمدرسة معينة، لها رابط مشاهدة عام (slug) ورابط تعديل خاص (manageToken).
 */
export const initiatives = pgTable("initiatives", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(), // رابط المشاهدة العام
  manageToken: text("manage_token").notNull().unique(), // رابط التعديل الخاص
  title: text("title").notNull().default("مبادرة يامال العز"),
  region: text("region").notNull().default(""), // المنطقة التعليمية
  audience: text("audience").notNull().default("للطلاب"), // جمهور النسخة
  principalTitle: text("principal_title").notNull().default("مدير المدرسة"), // مدير أو مدير المدرسة
  stage: text("stage").notNull().default("جميع المراحل الدراسية"), // المرحلة الدراسية
  schoolName: text("school_name").notNull(),
  principalName: text("principal_name").notNull(), // اسم مدير المدرسة
  leaderName: text("leader_name").notNull(), // منفذ المبادرة
  leaderRole: text("leader_role").notNull().default("رائد النشاط"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/** زيارات رابط المشاهدة — أساس عداد المشاهدات في التقرير */
export const visits = pgTable(
  "visits",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    initiativeId: uuid("initiative_id")
      .notNull()
      .references(() => initiatives.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("visits_initiative_idx").on(t.initiativeId)],
);

/** المسجلون في سجل الاعتزاز — أساس إثباتات التنفيذ في التقرير */
export const participants = pgTable(
  "participants",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    initiativeId: uuid("initiative_id")
      .notNull()
      .references(() => initiatives.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    grade: text("grade").notNull().default(""), // الصف / الفصل
    quizScore: integer("quiz_score").notNull().default(0), // من 5
    saluted: boolean("saluted").notNull().default(false), // أدّى التحية للعلم
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("participants_initiative_idx").on(t.initiativeId)],
);

/** مشاركات الجمهور في لوحة العز: رسائل، بطاقات، رسومات، رسائل صوتية */
export const wallPosts = pgTable(
  "wall_posts",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    initiativeId: uuid("initiative_id")
      .notNull()
      .references(() => initiatives.id, { onDelete: "cascade" }),
    kind: text("kind").notNull().default("message"), // message | card | draw | voice
    region: text("region").notNull().default("الرياض"),
    name: text("name").notNull().default(""),
    role: text("role").notNull().default("طالب"),
    message: text("message").notNull().default(""),
    media: text("media").notNull().default(""), // dataURL للرسمة أو التسجيل
    approved: boolean("approved").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("wall_posts_initiative_idx").on(t.initiativeId)],
);

export type Initiative = typeof initiatives.$inferSelect;
export type Participant = typeof participants.$inferSelect;
export type Visit = typeof visits.$inferSelect;
export type WallPost = typeof wallPosts.$inferSelect;
