let authorizationHeader: string | null = null;

// 관리자 로그인 정보 설정
export const setAdminCredentials = (
  username: string,
  password: string
): void => {
  authorizationHeader = `Basic ${btoa(`${username}:${password}`)}`;
};

// API 요청에 사용할 인증 헤더 반환
export const getAuthorizationHeader = (): Record<string, string> => {
  if (!authorizationHeader) {
    return {};
  }

  return {
    Authorization: authorizationHeader,
  };
};

// 로그아웃
export const clearAdminCredentials = (): void => {
  authorizationHeader = null;
};
