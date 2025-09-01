import { logger } from './logger';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

class AuthManager {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private refreshPromise: Promise<void> | null = null;

  setTokens({ accessToken, refreshToken }: AuthTokens) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;

    logger.info('Tokens atualizados');
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  clear() {
    this.accessToken = null;
    this.refreshToken = null;
    this.refreshPromise = null;

    logger.info('Tokens removidos');
  }

  async refreshAccessToken(): Promise<void> {
    // Prevent multiple refresh calls
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    if (!this.refreshToken) {
      throw new Error('Refresh token não disponível');
    }

    try {
      this.refreshPromise = this.performRefresh();
      await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  private async performRefresh(): Promise<void> {
    try {
      // TODO: Implement actual refresh token call
      const response = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refreshToken: this.refreshToken,
        }),
      });

      if (!response.ok) {
        throw new Error('Falha ao atualizar token');
      }

      const data = await response.json();
      this.setTokens(data);

      logger.info('Token atualizado com sucesso');
    } catch (error) {
      logger.error('Erro ao atualizar token', { error });
      this.clear();
      throw error;
    }
  }
}

export const authManager = new AuthManager();