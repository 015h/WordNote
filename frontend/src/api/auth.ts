const STORAGE_KEY = 'admin_authorization';

// 브라우저 저장소에서 기존 인증 정보 복원
let authorizationHeader: string | null =
  typeof window !== 'undefined'
    ? sessionStorage.getItem(STORAGE_KEY)
    : null;

// 관리자 로그인 정보 설정
export const setAdminCredentials = (
  username: string,
  password: string
): void => {
  authorizationHeader = `Basic ${btoa(`${username}:${password}`)}`;

  sessionStorage.setItem(STORAGE_KEY, authorizationHeader);
};

// 저장된 인증 정보 존재 여부
export const hasAdminCredentials = (): boolean => {
  return authorizationHeader !== null;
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
  sessionStorage.removeItem(STORAGE_KEY);
};
