import { apiClient } from "@/shared/api";
import {
  mapUserDetails,
  type AuthSession,
  type LoginCredentials,
  type LoginResponseDto,
} from "@/entities/auth/model/types";

export async function login(
  credentials: LoginCredentials,
): Promise<AuthSession> {
  const { data } = await apiClient.post<LoginResponseDto>(
    "/auth/login",
    credentials,
  );

  return {
    access: data.access,
    user: mapUserDetails(data.user),
  };
}
