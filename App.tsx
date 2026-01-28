import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './HomeScreen';
import BookReaderScreen from './BookReaderScreen';
import LibraryScreen from './LibraryScreen';
import StudyHubScreen from './StudyHubScreen';
import MainTabNavigator from './MainTabNavigator';

export type RootStackParamList = {
    Main: undefined;
    BookReader: { bookId: string; bookTitle: string; pdfUri: string | 'sample' };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
    return (
        <NavigationContainer>
            <StatusBar style="dark" />
            <Stack.Navigator
                screenOptions={{
                    headerShown: false,
                    animation: 'fade',
                }}
            >
                <Stack.Screen name="Main" component={MainTabNavigator} />
                <Stack.Screen
                    name="BookReader"
                    component={BookReaderScreen}
                    options={{
                        presentation: 'fullScreenModal',
                        animation: 'slide_from_right',
                    }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
