import React from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from './HomeScreen';
import LibraryScreen from './LibraryScreen';
import StudyHubScreen from './StudyHubScreen';
import Svg, { Path } from 'react-native-svg';
import { Shadow } from 'react-native-shadow-2';

const HomeIcon = ({ color = "#171717" }) => (
    <Svg width={25} height={25} viewBox="0 0 25 25" fill="none">
        <Path
            d="M18.2859 3.04785C17.4777 3.04785 16.7025 3.36894 16.131 3.94048C15.5594 4.51202 15.2383 5.28719 15.2383 6.09547V18.2859C15.2383 19.0942 15.5594 19.8694 16.131 20.4409C16.7025 21.0125 17.4777 21.3336 18.2859 21.3336C19.0942 21.3336 19.8694 21.0125 20.4409 20.4409C21.0125 19.8694 21.3336 19.0942 21.3336 18.2859C21.3336 17.4777 21.0125 16.7025 20.4409 16.131C19.8694 15.5594 19.0942 15.2383 18.2859 15.2383H6.09547C5.28719 15.2383 4.51202 15.5594 3.94048 16.131C3.36894 16.7025 3.04785 17.4777 3.04785 18.2859C3.04785 19.0942 3.36894 19.8694 3.94048 20.4409C4.51202 21.0125 5.28719 21.3336 6.09547 21.3336C6.90375 21.3336 7.67892 21.0125 8.25046 20.4409C8.822 19.8694 9.14309 19.0942 9.14309 18.2859V6.09547C9.14309 5.28719 8.822 4.51202 8.25046 3.94048C7.67892 3.36894 6.90375 3.04785 6.09547 3.04785C5.28719 3.04785 4.51202 3.36894 3.94048 3.94048C3.36894 4.51202 3.04785 5.28719 3.04785 6.09547C3.04785 6.90375 3.36894 7.67892 3.94048 8.25046C4.51202 8.822 5.28719 9.14309 6.09547 9.14309H18.2859C19.0942 9.14309 19.8694 8.822 20.4409 8.25046C21.0125 7.67892 21.3336 6.90375 21.3336 6.09547C21.3336 5.28719 21.0125 4.51202 20.4409 3.94048C19.8694 3.36894 19.0942 3.04785 18.2859 3.04785Z"
            stroke={color}
            strokeWidth="2.28571"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const LibraryIcon = ({ color = "#171717" }) => (
    <Svg width={19} height={25} viewBox="0 0 19 25" fill="none">
        <Path
            d="M3.22942 24.3125C2.16139 24.3125 1.35621 24.0441 0.813896 23.5073C0.271578 22.9705 0.000419617 22.1709 0.000419617 21.1084V9.02246C0.000419617 7.96549 0.271578 7.16862 0.813896 6.63184C1.35621 6.09505 2.16139 5.82666 3.22942 5.82666H15.249C16.3225 5.82666 17.1305 6.09782 17.6728 6.64014C18.2151 7.17692 18.4863 7.97103 18.4863 9.02246V21.1084C18.4863 22.1654 18.2262 22.9622 17.706 23.499C17.1858 24.0413 16.4526 24.3125 15.5063 24.3125H3.22942ZM2.21673 4.02539C2.28313 3.61589 2.42701 3.29769 2.64837 3.0708C2.86972 2.84391 3.20729 2.73047 3.66106 2.73047H14.8256C15.2794 2.73047 15.617 2.84391 15.8383 3.0708C16.0597 3.29769 16.2008 3.61589 16.2617 4.02539H2.21673ZM4.018 1.20312C4.04567 0.815755 4.17018 0.519694 4.39153 0.314941C4.61289 0.104655 4.93385 -0.000488281 5.35442 -0.000488281H13.124C13.5445 -0.000488281 13.8655 0.104655 14.0868 0.314941C14.3137 0.519694 14.4382 0.815755 14.4604 1.20312H4.018Z"
            fill={color}
        />
    </Svg>
);

const GridIcon = ({ color = "#171717" }) => (
    <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
        <Path
            d="M1.9096 8.84082C1.27874 8.84082 0.802828 8.68311 0.481865 8.36768C0.160901 8.05225 0.000419617 7.56527 0.000419617 6.90674V1.93457C0.000419617 1.27604 0.160901 0.789062 0.481865 0.473633C0.802828 0.158203 1.27874 0.000488281 1.9096 0.000488281H6.93987C7.57073 0.000488281 8.04664 0.158203 8.36761 0.473633C8.68857 0.789062 8.84905 1.27604 8.84905 1.93457V6.90674C8.84905 7.56527 8.68857 8.05225 8.36761 8.36768C8.04664 8.68311 7.57073 8.84082 6.93987 8.84082H1.9096ZM12.5761 8.84082C11.9397 8.84082 11.461 8.68311 11.1401 8.36768C10.8246 8.05225 10.6669 7.56527 10.6669 6.90674V1.93457C10.6669 1.27604 10.8246 0.789062 11.1401 0.473633C11.461 0.158203 11.9397 0.000488281 12.5761 0.000488281H17.6064C18.2372 0.000488281 18.7131 0.158203 19.0341 0.473633C19.3551 0.789062 19.5156 1.27604 19.5156 1.93457V6.90674C19.5156 7.56527 19.3551 8.05225 19.0341 8.36768C18.7131 8.68311 18.2372 8.84082 17.6064 8.84082H12.5761ZM1.9096 19.5073C1.27874 19.5073 0.802828 19.3496 0.481865 19.0342C0.160901 18.7188 0.000419617 18.2318 0.000419617 17.5732V12.6011C0.000419617 11.9425 0.160901 11.4556 0.481865 11.1401C0.802828 10.8192 1.27874 10.6587 1.9096 10.6587H6.93987C7.57073 10.6587 8.04664 10.8192 8.36761 11.1401C8.68857 11.4556 8.84905 11.9425 8.84905 12.6011V17.5732C8.84905 18.2318 8.68857 18.7188 8.36761 19.0342C8.04664 19.3496 7.57073 19.5073 6.93987 19.5073H1.9096ZM12.5761 19.5073C11.9397 19.5073 11.461 19.3496 11.1401 19.0342C10.8246 18.7188 10.6669 18.2318 10.6669 17.5732V12.6011C10.6669 11.9425 10.8246 11.4556 11.1401 11.1401C11.461 10.8192 11.9397 10.6587 12.5761 10.6587H17.6064C18.2372 10.6587 18.7131 10.8192 19.0341 11.1401C19.3551 11.4556 19.5156 11.9425 19.5156 12.6011V17.5732C19.5156 18.2318 19.3551 18.7188 19.0341 19.0342C18.7131 19.3496 18.2372 19.5073 17.6064 19.5073H12.5761Z"
            fill={color}
        />
    </Svg>
);

export type MainTabParamList = {
    Home: undefined;
    Library: undefined;
    StudyHub: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const CustomTabBar = ({ state, descriptors, navigation }: any) => {
    return (
        <View style={styles.navDockContainer}>
            <Shadow
                distance={20}
                startColor={'rgba(0, 0, 0, 0.05)'}
                offset={[0, 20]}
                containerStyle={styles.navDockShadow}
            >
                <View style={styles.navDock}>
                    {state.routes.map((route: any, index: number) => {
                        const { options } = descriptors[route.key];
                        const isFocused = state.index === index;

                        const onPress = () => {
                            const event = navigation.emit({
                                type: 'tabPress',
                                target: route.key,
                                canPreventDefault: true,
                            });

                            if (!isFocused && !event.defaultPrevented) {
                                navigation.navigate(route.name);
                            }
                        };

                        let icon;
                        let label = route.name;

                        if (route.name === 'Home') icon = <HomeIcon />;
                        if (route.name === 'Library') icon = <LibraryIcon />;
                        if (route.name === 'StudyHub') {
                            icon = <GridIcon />;
                            label = 'Study Hub';
                        }

                        return (
                            <Pressable
                                key={route.key}
                                onPress={onPress}
                                style={isFocused ? styles.navItemActive : styles.navItem}
                            >
                                {icon}
                                <Text style={styles.navText}>{label}</Text>
                            </Pressable>
                        );
                    })}
                </View>
            </Shadow>
        </View>
    );
};

export default function MainTabNavigator() {
    return (
        <Tab.Navigator
            tabBar={(props) => <CustomTabBar {...props} />}
            screenOptions={{
                headerShown: false,
            }}
        >
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Library" component={LibraryScreen} />
            <Tab.Screen name="StudyHub" component={StudyHubScreen} />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    navDockContainer: {
        position: 'absolute',
        bottom: 5,
        left: 0,
        right: 0,
        alignItems: 'center',
        paddingBottom: 20,
    },
    navDockShadow: {
        width: 254.29,
    },
    navDock: {
        width: 254.29,
        backgroundColor: '#FFFFFF',
        borderRadius: 30,
        paddingHorizontal: 5,
        paddingVertical: 5,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    navItem: {
        width: 81,
        height: 54,
        justifyContent: 'center',
        alignItems: 'center',
    },
    navItemActive: {
        width: 82,
        height: 55,
        borderRadius: 25,
        backgroundColor: '#E5E5E5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    navText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#171717',
        marginTop: 3,
    },
});
