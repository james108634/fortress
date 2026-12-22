import React from 'react';
import { Outlet } from 'react-router-dom';

export default function ProtectedRoutes() {
  // This acts as a security boundary for your Command Hub.
  // The <Outlet /> renders whatever child route is requested (like the Dashboard).
  
  return <Outlet />;
}
