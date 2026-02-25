export interface PageScopeUserInfo {
  id: string;
  name: string;
  gender: string;
  locale: string;
  last_name: string;
  first_name: string;
  profile_pic: string;
}

export interface User {
  id: string;
  name: string;
  gender: string;
  locale: string;
  last_name: string;
  first_name: string;
  profile_pic: string;
  created_at?: string;
  updated_at?: string;
  roles?: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  facebook_user?: {
    id: string;
    name: string;
    email?: string;
    picture?: string;
    locale?: string;
    timezone?: number;
  };
  subscriptions?: Array<{
    id: string;
    plan_id?: string;
    status?: string;
    created_at?: string;
    expires_at?: string;
  }>;
  page_admins?: Array<{
    id: string;
    facebook_page_id: string;
    facebook_user_id: string;
    role?: string;
    permissions?: string[];
    fan_page: {
      id: string;
      facebook_page_id: string;
      name: string;
      category?: string;
      picture?: string;
      access_token?: string;
    };
  }>;
}

export interface UserMeResponse {
  user: {
    id: string;
    created_at: string;
    updated_at: string;
  };
  roles: Array<{
    id: string;
    name: string;
    description: string;
  }>;
  subscriptions: Array<{
    id: string;
    plan_id?: string;
    status?: string;
    created_at?: string;
    expires_at?: string;
  }>;
  facebook_user?: {
    id: string;
    name: string;
    email?: string;
    picture?: string;
    locale?: string;
    timezone?: number;
  };
  page_admins: Array<{
    id: string;
    facebook_page_id: string;
    facebook_user_id: string;
    role?: string;
    permissions?: string[];
    fan_page: {
      id: string;
      facebook_page_id: string;
      name: string;
      category?: string;
      picture?: string;
      access_token?: string;
    };
  }>;
}

export interface LogoutResponse {
  message: string;
}


