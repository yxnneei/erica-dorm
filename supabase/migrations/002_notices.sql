-- 공지사항 테이블
CREATE TABLE public.notices (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general' CHECK (category IN ('general', 'pinned', 'urgent')),
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

-- 모든 인증 사용자 조회 가능
CREATE POLICY "Authenticated can read notices"
  ON public.notices FOR SELECT TO authenticated USING (true);

-- admin만 작성/수정/삭제 가능
CREATE POLICY "Admin can insert notices"
  ON public.notices FOR INSERT TO authenticated
  WITH CHECK (get_my_role() = 'admin');

CREATE POLICY "Admin can update notices"
  ON public.notices FOR UPDATE TO authenticated
  USING (get_my_role() = 'admin');

CREATE POLICY "Admin can delete notices"
  ON public.notices FOR DELETE TO authenticated
  USING (get_my_role() = 'admin');
