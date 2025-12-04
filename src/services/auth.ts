const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export class AuthService {
  static async login(email: string, password: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, motDePasse: password }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Erreur de connexion');
      }
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      localStorage.setItem('userRoles', JSON.stringify(data.roles));
      localStorage.setItem('currentRole', data.roles[0]);
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  static async register(userData: any): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom: userData.name,
          email: userData.email,
          motDePasse: userData.password,
          userType: userData.userType
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Erreur d\'inscription');
      }
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      localStorage.setItem('userRoles', JSON.stringify(data.roles));
      localStorage.setItem('currentRole', data.roles[0]);
      
      return data;
    } catch (error) {
      throw error;
    }
  }

  static logout() {
    localStorage.clear();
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
    return localStorage.getItem('currentRole');
  }

  static getUserRoles(): string[] {
    const roles = localStorage.getItem('userRoles');
    return roles ? JSON.parse(roles) : [];
  }

  static setCurrentRole(role: string): void {
    localStorage.setItem('currentRole', role);
  }

  static async switchRole(role: string): Promise<void> {
    try {
      const response = await fetch(`${API_BASE_URL}/user/switch-role`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getToken()}`
        },
        body: JSON.stringify({ role }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Erreur de changement de rôle');
      }
      
      localStorage.setItem('userRoles', JSON.stringify(data.roles));
      localStorage.setItem('currentRole', role);
    } catch (error) {
      throw error;
    }
  }
}