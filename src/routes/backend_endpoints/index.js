export const BACKEND_URL=import.meta.env.VITE_BACKEND_URL;


export const TEMP_USER_ENDPOINT = `${BACKEND_URL}/auth/tempUser`;
export const RESEND_CODE_ENDPOINT = `${BACKEND_URL}/auth/resend-code`;
export const CREATE_USER_ENDPOINT = `${BACKEND_URL}/auth/create-user`;
export const RESET_PASSWORD_EMAIL = `${BACKEND_URL}/auth/reset-password-link`;
export const CHECK_RESET_TOKEN = `${BACKEND_URL}/auth/check-reset-token`;
export const RESET_PASSWORD = `${BACKEND_URL}/auth/reset-password`;
export const LOGIN_ENDPOINT = `${BACKEND_URL}/auth/login`;
export const GET_AUTHENTICATED_USER = `${BACKEND_URL}/auth/get-user-data`;
export const LOGOUT_USER = `${BACKEND_URL}/auth/logout`;

export const GOOGLEAUTH_ROUTE = `${BACKEND_URL}/auth/google`;

export const UPLOAD_USER_IMAGE = `${BACKEND_URL}/auth/user-image`;
export const UPDATE_PROFILE = `${BACKEND_URL}/auth/update-profile`;
export const CHANGE_PASSWORD = `${BACKEND_URL}/auth/change-password`;

export const REPORT_ITEM = `${BACKEND_URL}/auth/report-item`;
export const GET_ALL_REPORTS = `${BACKEND_URL}/auth/reports`;
export const DELETE_REPORT = `${BACKEND_URL}/auth/delete-report`;
export const GET_LOST_FOUND_REPORTS = `${BACKEND_URL}/auth/get-lost-found-reports`;

export const GET_ALL_USERS = `${BACKEND_URL}/auth/all-users`;
export const UPDATE_USER_STATUS = `${BACKEND_URL}/auth/user-status`;
export const DELETE_USER_BY_ID = `${BACKEND_URL}/auth/delete-user`;
export const GET_ALL_NOTIFICATIONS = `${BACKEND_URL}/auth/all-notifications`;
export const CLEAR_ALL_NOTIFICATIONS = `${BACKEND_URL}/auth/clear-all-notification`;
export const DELETE_SINGLE_NOTIFICATION = `${BACKEND_URL}/auth/clear-single`;
export const MARK_ALL_NOTIFICATIONS_READ = `${BACKEND_URL}/auth/notifications/mark-all-read`;
export const UPDATE_ITEM_STATUS = `${BACKEND_URL}/auth/update-item-status`;
export const GET_ALL_MATCHES = `${BACKEND_URL}/auth/get-all-matches`;
export const DELETE_SINGLE_MATCH = `${BACKEND_URL}/auth/delete-match`;
export const GET_USER_ROOMS = `${BACKEND_URL}/auth/get-rooms`;
export const DELETE_SINGLE_ROOM = `${BACKEND_URL}/auth/delete-room`;
export const CREATE_CHAT_ROOM = `${BACKEND_URL}/auth/create-chat-room`;
export const UPLOAD_MESSAGE_IMAGE = `${BACKEND_URL}/auth/upload-chat-image`;
export const GET_ROOM_MESSAGES = `${BACKEND_URL}/auth/room-messages`;