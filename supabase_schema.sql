-- To-Do List 앱을 위한 Supabase 테이블 스키마
-- 이 SQL을 Supabase 대시보드의 SQL Editor에서 실행해주세요.

CREATE TABLE public.todos (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  title text NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  difficulty text NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT todos_pkey PRIMARY KEY (id)
);

-- RLS (Row Level Security) 설정
-- 테스트용이므로 모든 사용자의 접근을 허용합니다. (프로덕션에서는 적절히 제한해야 합니다.)
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access" 
ON public.todos 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- 실시간 구독 허용
BEGIN;
  DROP PUBLICATION IF EXISTS supabase_realtime;
  CREATE PUBLICATION supabase_realtime;
COMMIT;
ALTER PUBLICATION supabase_realtime ADD TABLE public.todos;
