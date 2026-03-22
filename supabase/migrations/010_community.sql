-- 커뮤니티 게시글 테이블
CREATE TABLE public.community_posts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  category TEXT NOT NULL CHECK (category IN ('share', 'info', 'lost', 'study', 'free')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  like_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 게시글 댓글 테이블
CREATE TABLE public.post_comments (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id BIGINT NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 게시글 좋아요 테이블
CREATE TABLE public.post_likes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id BIGINT NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;

-- 게시글: 모든 인증 사용자 조회 가능
CREATE POLICY "Authenticated can read posts"
  ON public.community_posts FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can create posts"
  ON public.community_posts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

-- 본인 작성글만 수정/삭제 가능 (admin은 삭제 가능)
CREATE POLICY "Author can update own post"
  ON public.community_posts FOR UPDATE TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Author or admin can delete post"
  ON public.community_posts FOR DELETE TO authenticated
  USING (auth.uid() = author_id OR get_my_role() = 'admin');

-- 댓글: 모든 인증 사용자 조회 가능
CREATE POLICY "Authenticated can read comments"
  ON public.post_comments FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated can create comments"
  ON public.post_comments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Author can update own comment"
  ON public.post_comments FOR UPDATE TO authenticated
  USING (auth.uid() = author_id);

CREATE POLICY "Author or admin can delete comment"
  ON public.post_comments FOR DELETE TO authenticated
  USING (auth.uid() = author_id OR get_my_role() = 'admin');

-- 좋아요: 모든 인증 사용자 조회 가능, 본인만 추가/취소
CREATE POLICY "Authenticated can read likes"
  ON public.post_likes FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can like posts"
  ON public.post_likes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike posts"
  ON public.post_likes FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
