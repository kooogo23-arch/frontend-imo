export class AuthService {
  static login(token: string, userId: string, userType: string) {
    localStorage.setItem('token', token);
    localStorage.setItem('userId', userId);
    localStorage.setItem('userType', userType);
  }

  static logout() {
    localStorage.clear();
    // Force complete page reload to reset all application state
    window.location.href = '/login';
  }

  static isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  static getToken(): string | null {
    return localStorage.getItem('token');
  }

  static getUserId(): string | null {
    return localStorage.getItem('userId');
  }

  static getUserType(): string | null {
    return localStorage.getItem('userType');
  }
}