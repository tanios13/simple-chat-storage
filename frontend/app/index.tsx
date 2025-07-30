import React from "react";
import { AuthWrapper } from "./wrappers/AuthWrapper";
import MainScreen from "./screens/MainScreen";

export default function Index() {
  return (
    <AuthWrapper>
      <MainScreen />
    </AuthWrapper>
  );
}