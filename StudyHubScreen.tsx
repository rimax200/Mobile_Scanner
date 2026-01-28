import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList } from './MainTabNavigator';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';

const ArrowLeftIcon = ({ size = 24, color = "#1B1B1B" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M19 12H5M12 19l-7-7 7-7" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

type StudyHubScreenProps = {
    navigation: NativeStackNavigationProp<MainTabParamList, 'StudyHub'>;
};

const StudyHubScreen: React.FC<StudyHubScreenProps> = ({ navigation }) => {
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Pressable
                    onPress={() => navigation.goBack()}
                    style={({ pressed }) => [
                        styles.backButton,
                        { opacity: pressed ? 0.7 : 1 }
                    ]}
                >
                    <ArrowLeftIcon size={24} />
                </Pressable>
                <Text style={styles.title}>Study Hub</Text>
            </View>

            <View style={styles.content}>
                <LinearGradient
                    colors={['#353A5A', '#1F2138']}
                    style={styles.emptyCard}
                >
                    <Text style={[styles.emptyText, { color: '#FFFFFF' }]}>Study Hub is coming soon.</Text>
                    <Text style={[styles.subText, { color: '#C0C6EA' }]}>Flashcards, Summaries and Quizzes will be here.</Text>
                </LinearGradient>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F2F2',
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 30,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    title: {
        fontSize: 34,
        fontWeight: 'bold',
        color: '#1B1B1B',
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    emptyCard: {
        padding: 40,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
    },
    subText: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 8,
    },
});

export default StudyHubScreen;
