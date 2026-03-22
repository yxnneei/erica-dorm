import * as z from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "이름은 2자 이상이어야 합니다"),
  student_id: z
    .string()
    .length(10, "학번은 10자리입니다")
    .regex(/^\d+$/, "학번은 숫자만 입력해주세요"),
  email: z
    .string()
    .email("이메일 형식이 아닙니다")
    .endsWith(
      "@hanyang.ac.kr",
      "한양대학교 이메일(@hanyang.ac.kr)만 사용 가능합니다",
    ),
  password: z.string().min(8, "비밀번호는 8자 이상이어야 합니다"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
