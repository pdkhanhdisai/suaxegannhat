import { User } from '../types';

const USERS_KEY = 'fixgo_users';
const CURRENT_USER_KEY = 'fixgo_current_user';

// Helper to simulate password hashing
const hashPassword = (password: string) => {
  return btoa(password); // Simple base64 for demo (Not secure for production)
};

export const authService = {
  // Register a new user
  register: (name: string, phone: string, password: string, role: 'customer' | 'mechanic'): { success: boolean; message: string; user?: User } => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];

    if (users.find(u => u.phone === phone)) {
      return { success: false, message: 'Số điện thoại này đã được đăng ký!' };
    }

    const newUser: User = {
      id: Date.now().toString(),
      name,
      phone,
      password: hashPassword(password),
      role
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Auto login
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return { success: true, message: 'Đăng ký thành công!', user: newUser };
  },

  // Login existing user
  login: (phone: string, password: string): { success: boolean; message: string; user?: User } => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    const user = users.find(u => u.phone === phone && u.password === hashPassword(password));

    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return { success: true, message: 'Đăng nhập thành công', user };
    }

    return { success: false, message: 'Số điện thoại hoặc mật khẩu không đúng.' };
  },

  // Get currently logged in user
  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  // Logout
  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};