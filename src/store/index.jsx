import {create} from 'zustand';
import { createAuthSlice } from './slice/user-slice';
import { createReportSlice } from './slice/report-slice';
import { createUserSlice } from './slice/allUsers-slice';
import { createNotificationSlice } from './slice/notification-slice';
import { createMatchSlice } from './slice/match-slice';
import { createRoomSlice } from './slice/room-slice';

export const useAppStore=create()((...a)=>(
    {

        ...createAuthSlice(...a),
        ...createReportSlice(...a),
        ...createUserSlice(...a),
        ...createNotificationSlice(...a),
        ...createMatchSlice(...a),
        ...createRoomSlice(...a),
    }
));