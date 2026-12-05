import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Report } from './domain';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  MyReports: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  CreateReport: undefined;
  ReportDetail: { reportId: string; initialReport?: Report };
};
