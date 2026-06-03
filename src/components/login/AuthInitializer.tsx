// App.tsx (or AuthInitializer.tsx)
import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {  useLazyGetCurrentUserQuery } from '@/redux/features/auth/authApi';
import { clearCredentials, restoreCredentials, setCredentials } from '@/redux/features/auth/authSlice';
import { DUMMY_AUTH_BYPASS_ENABLED, DUMMY_AUTH_USER, STATIC_DEMO_MODE } from '@/lib/mockAuth';
import { getStaticSessionUser } from '@/lib/staticSession';

export default function AuthInitializer({ children }: { children: React.ReactNode }) {
    const dispatch = useDispatch();
    const [trigger, { data, isSuccess, isError }] = useLazyGetCurrentUserQuery();


    useEffect(() => {
        if (STATIC_DEMO_MODE) {
            const sessionUser = getStaticSessionUser();

            if (sessionUser) {
                dispatch(restoreCredentials({ user: sessionUser }));
            } else {
                dispatch(clearCredentials());
            }

            return;
        }

        if (DUMMY_AUTH_BYPASS_ENABLED) {
            dispatch(setCredentials({ user: DUMMY_AUTH_USER }));
            return;
        }

        // call backend to confirm cookie/session and get user
        trigger();
    }, [dispatch, trigger]);

    useEffect(() => {
        if (DUMMY_AUTH_BYPASS_ENABLED) return;

        if (isSuccess && data && data?.success) {
            console.log("DATA", data)
            dispatch(setCredentials({
                user: data?.data || null,
            }));
        }

        if (isError) {
            console.log('err', isError, data)
            dispatch(clearCredentials());  // important
        }
    }, [isSuccess, isError, data, dispatch]);


    // show children immediately; if you need to block render until check finishes,
    // you can conditionally render a loader while !isSuccess && !isError && loading
    return <>{children}</>;
}
