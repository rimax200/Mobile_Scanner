import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    ImageBackground,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './App';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Stop, Path } from 'react-native-svg';
import MaskedView from '@react-native-masked-view/masked-view';
import { Shadow } from 'react-native-shadow-2';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Book, SAMPLE_BOOKS, getBookCover } from './types';
import { ENABLE_NATIVE_FEATURES } from './config';

// Conditional imports for native features
let DocumentPicker: any;
let PdfThumbnail: any;
let FileSystem: any;
let uuid: any;

if (ENABLE_NATIVE_FEATURES) {
    DocumentPicker = require('react-native-document-picker').default;
    PdfThumbnail = require('react-native-pdf-thumbnail').default;
    FileSystem = require('expo-file-system/legacy');
    uuid = require('react-native-uuid');
}

// --- FADE CUSTOMIZATION ---
const FADE_HEIGHT = 100;
const BACKGROUND_COLOR = '#F2F2F2';
const LIBRARY_STORAGE_KEY = '@scanner_app_library_v2'; // Changed key to force reset
// --------------------------

// Custom Icon Components
const HeadphonesIcon = ({ size = 24, color = "#FFFFFF" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
            d="M3 14v3a3 3 0 0 0 3 3h1M21 14v3a3 3 0 0 1-3 3h-1M3 14V9a9 9 0 0 1 18 0v5M3 14h2a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2H3M21 14h-2a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h2"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const WaveformIcon = ({ size = 24, color = "#C0C6EA" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M2 12h2M6 8v8M10 6v12M14 4v16M18 8v8M22 12h-2" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const ArrowRightIcon = ({ size = 24, color = "#FFFFFF" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M5 12h14M12 5l7 7-7 7" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

const PlusIcon = ({ size = 31, color = "#1971EF" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
            d="M12 5V19M5 12H19"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

import { MainTabParamList } from './MainTabNavigator';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type HomeScreenProps = {
    navigation: any; // Using any temporarily to avoid complex composite types for now
};

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
    const [library, setLibrary] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);

    // Load library from AsyncStorage on mount
    useEffect(() => {
        const resetAndLoad = async () => {
            // Optional: Uncomment next line if you want to wipe everything again on reload
            // await AsyncStorage.removeItem(LIBRARY_STORAGE_KEY);
            loadLibrary();
        };
        resetAndLoad();
    }, []);

    const loadLibrary = async () => {
        try {
            const stored = await AsyncStorage.getItem(LIBRARY_STORAGE_KEY);
            if (stored) {
                let parsedLibrary: Book[] = JSON.parse(stored);
                // If the user only has the old single sample book, update them to the new set
                if (parsedLibrary.length === 1 && parsedLibrary[0].id === 'sample-001') {
                    parsedLibrary = SAMPLE_BOOKS;
                    await AsyncStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(parsedLibrary));
                }
                setLibrary(parsedLibrary);
            } else {
                // First launch - initialize with sample books
                const initialLibrary = SAMPLE_BOOKS;
                await AsyncStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(initialLibrary));
                setLibrary(initialLibrary);
            }
        } catch (error) {
            console.error('Error loading library:', error);
            setLibrary(SAMPLE_BOOKS);
        } finally {
            setIsLoading(false);
        }
    };

    const saveLibrary = async (newLibrary: Book[]) => {
        try {
            await AsyncStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(newLibrary));
            setLibrary(newLibrary);
        } catch (error) {
            console.error('Error saving library:', error);
            Alert.alert('Error', 'Failed to save book to library');
        }
    };

    const handleAddBook = async () => {
        if (!ENABLE_NATIVE_FEATURES) {
            Alert.alert(
                'Feature Unavailable',
                'PDF import requires a development build. This feature is disabled in Expo Go.\n\nTo enable: Set ENABLE_NATIVE_FEATURES = true in config.ts and build with EAS.',
                [{ text: 'OK' }]
            );
            return;
        }

        try {
            setIsProcessing(true);

            // Pick PDF file
            const result = await DocumentPicker.pickSingle({
                type: [DocumentPicker.types.pdf],
            });

            if (!result || !result.uri) {
                setIsProcessing(false);
                return;
            }

            // Generate thumbnail from first page
            const thumbnail = await PdfThumbnail.generate(result.uri, 0);

            // Copy thumbnail to persistent directory
            const thumbnailFileName = `${uuid.v4()}.jpg`;
            const thumbnailPath = `${FileSystem.documentDirectory}/${thumbnailFileName}`;
            await FileSystem.copyAsync({
                from: thumbnail.uri,
                to: thumbnailPath,
            });

            // Extract title from filename
            const fileName = result.name || 'Untitled Book';
            const title = fileName.replace('.pdf', '');

            // Create new book entry
            const newBook: Book = {
                id: uuid.v4() as string,
                title,
                coverUri: thumbnailPath,
                pdfUri: result.uri,
            };

            // Add to library
            const updatedLibrary = [...library, newBook];
            await saveLibrary(updatedLibrary);

            setIsProcessing(false);
        } catch (error) {
            setIsProcessing(false);
            if (!DocumentPicker.isCancel(error)) {
                console.error('Error adding book:', error);
                Alert.alert('Error', 'Failed to add book. Please try again.');
            }
        }
    };
    return (
        <View style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Header Section */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <Text style={styles.welcomeText}>Welcome back,</Text>
                        <Text style={styles.nameText}>Maxwell</Text>
                    </View>
                    <View style={styles.headerRight}>
                        <StreakBadge days={6} />
                        <Image
                            source={require('./Assets/profileImage.png')}
                            style={styles.profileImage}
                        />
                    </View>
                </View>

                {/* Dual Feature Grid */}
                <View style={styles.featureGrid}>
                    {/* Blue Flashcard Card */}
                    <LinearGradient
                        colors={['#21C6FE', '#1971EF']}
                        style={styles.featureCard}
                    >
                        <View style={styles.cardBorder}>
                            <ImageBackground
                                source={require('./Assets/FlashCards_home.png')}
                                style={styles.cardBackground}
                                resizeMode="cover"
                            >
                                <View style={styles.cardTextContainer}>
                                    <Text style={styles.cardSubLabel}>TURN YOUR NOTES</Text>
                                    <Text style={styles.cardMainLabel}>Into FlashCards.</Text>
                                </View>
                            </ImageBackground>
                        </View>
                    </LinearGradient>

                    {/* Red Simplify Card */}
                    <LinearGradient
                        colors={['#B30000', '#6E0404']}
                        style={styles.featureCard}
                    >
                        <View style={styles.cardBorder}>
                            <ImageBackground
                                source={require('./Assets/SimplifyWidget.png')}
                                style={styles.cardBackground}
                                resizeMode="cover"
                            >
                                <View style={styles.cardTextContainer}>
                                    <Text style={[styles.cardSubLabel, { color: '#FFD0D0' }]}>
                                        SIMPLIFY HARD TOPICS
                                    </Text>
                                    <Text style={styles.cardMainLabel}>Instantly.</Text>
                                </View>
                            </ImageBackground>
                        </View>
                    </LinearGradient>
                </View>

                {/* Audio Lab Banner */}
                <LinearGradient
                    colors={['#353A5A', '#1F2138']}
                    style={styles.audioLabContainer}
                >
                    <View style={styles.audioLabContent}>
                        <View style={styles.audioLabTop}>
                            <Text style={styles.audioLabLabel}>Audio Lab</Text>
                            <WaveformIcon size={24} color="#FFFFFF" />
                        </View>

                        <View style={{ marginTop: 10 }}>
                            <MaskedView
                                maskElement={
                                    <Text style={styles.audioLabHeadline}>
                                        Continue Studying on the Go with Podcast Mode
                                    </Text>
                                }
                            >
                                <LinearGradient
                                    colors={['#9CC0FE', '#878BEE']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                >
                                    <Text style={[styles.audioLabHeadline, { opacity: 0 }]}>
                                        Continue Studying on the Go with Podcast Mode
                                    </Text>
                                </LinearGradient>
                            </MaskedView>
                        </View>

                        <TouchableOpacity activeOpacity={0.8} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} style={{ marginTop: 10 }}>
                            <LinearGradient
                                colors={['#6577A5', '#5C629C']}
                                style={styles.podcastButton}
                            >
                                <HeadphonesIcon size={16} color="#FFFFFF" />
                                <Text style={styles.podcastButtonText}>Start Podcast</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>

                {/* Library Section */}
                <View style={styles.librarySection}>
                    <View style={styles.libraryHeader}>
                        <Text style={styles.libraryTitle}>Your Library</Text>
                        <TouchableOpacity
                            style={styles.allBooksButton}
                            activeOpacity={0.7}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Text style={styles.allBooksText}>All Books</Text>
                            <View style={styles.arrowCircle}>
                                <ArrowRightIcon size={10} color="#FFFFFF" />
                            </View>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.booksScroll}
                    >
                        {isLoading ? (
                            <ActivityIndicator size="large" color="#1971EF" style={{ marginLeft: 20 }} />
                        ) : (
                            library.map((book) => (
                                <BookItem
                                    key={book.id}
                                    book={book}
                                    onPress={() => navigation.navigate('BookReader', {
                                        bookId: book.id,
                                        bookTitle: book.title,
                                        pdfUri: book.pdfUri
                                    })}
                                />
                            ))
                        )}
                    </ScrollView>
                </View>

                {/* Bottom spacing for FAB and Nav */}
                <View style={{ height: 200 }} />
            </ScrollView>

            {/* ChatGPT Style Fade */}
            <View style={styles.bottomFadeContainer} pointerEvents="none">
                <LinearGradient
                    colors={[`${BACKGROUND_COLOR}00`, BACKGROUND_COLOR]}
                    style={StyleSheet.absoluteFill}
                />
            </View>

            {/* Floating Action Button */}
            <Shadow
                distance={40}
                startColor={'rgba(0, 0, 0, 0.08)'}
                offset={[0, 10]}
                containerStyle={styles.fabShadow}
            >
                <TouchableOpacity
                    style={styles.fab}
                    activeOpacity={0.8}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    onPress={handleAddBook}
                    disabled={isProcessing}
                >
                    {isProcessing ? (
                        <ActivityIndicator size="small" color="#1971EF" />
                    ) : (
                        <PlusIcon size={31} />
                    )}
                </TouchableOpacity>
            </Shadow>
        </View>
    );
};

// Streak Badge Component
const StreakBadge: React.FC<{ days: number }> = ({ days }) => {
    const size = 44;
    const strokeWidth = 3;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = (days / 7) * circumference;

    return (
        <View style={styles.streakBadge}>
            <Svg width={size} height={size}>
                <Defs>
                    <SvgLinearGradient id="streakGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <Stop offset="0%" stopColor="#FF7B00" />
                        <Stop offset="100%" stopColor="#FF4B00" />
                    </SvgLinearGradient>
                </Defs>
                {/* Inactive Track */}
                <Circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#C2C1BE"
                    strokeWidth={strokeWidth}
                    fill="none"
                />
                {/* Active Progress */}
                <Circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="url(#streakGradient)"
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={`${progress} ${circumference}`}
                    strokeLinecap="round"
                    rotation="-90"
                    origin={`${size / 2}, ${size / 2}`}
                />
                {/* White Outline */}
                <Circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius + strokeWidth / 2 + 0.5}
                    stroke="#FFFFFF"
                    strokeWidth={0.5}
                    fill="none"
                />
            </Svg>
            <View style={styles.streakTextContainer}>
                <Text style={styles.streakNumber}>{days}</Text>
                <Text style={styles.streakDays}>Days</Text>
            </View>
        </View>
    );
};

const BookItem: React.FC<{ book: Book; onPress: () => void }> = ({ book, onPress }) => {
    const coverSource = getBookCover(book.coverUri);

    return (
        <TouchableOpacity style={styles.bookItem} onPress={onPress} activeOpacity={0.7}>
            <Shadow
                distance={5}
                startColor={'rgba(0, 0, 0, 0.06)'}
                offset={[0, 2]}
            >
                <Image
                    source={coverSource}
                    style={styles.bookCover}
                    resizeMode="cover"
                />
            </Shadow>
            <Text style={styles.bookTitle} numberOfLines={2}>
                {book.title}
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F2F2',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingTop: 60,
    },

    // Header Styles - Exact spec from HomePage-spec.md
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    headerLeft: {
        flex: 1,
    },
    welcomeText: {
        fontSize: 18,
        fontWeight: '500',
        color: '#8A8A8E',
    },
    nameText: {
        fontSize: 34,
        fontWeight: 'bold',
        color: '#1B1B1B',
        marginTop: -4,
        letterSpacing: -0.5,
        lineHeight: 40,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    profileImage: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },

    // Streak Badge Styles
    streakBadge: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    streakTextContainer: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
    },
    streakNumber: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1B1B1B',
        lineHeight: 16,
    },
    streakDays: {
        fontSize: 8,
        fontWeight: 'bold',
        color: '#1B1B1B',
        lineHeight: 10,
    },

    // Feature Grid Styles - 16px Margin, 5px gap, responsive width
    featureGrid: {
        flexDirection: 'row',
        gap: 5,
        marginHorizontal: 16,
        marginBottom: 5,
    },
    featureCard: {
        flex: 1,
        height: 158,
        borderRadius: 22,
        borderWidth: 5,
        borderColor: '#FFFFFF',
    },
    cardBorder: {
        flex: 1,
        borderRadius: 17,
        overflow: 'hidden',
    },
    cardBackground: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    cardTextContainer: {
        position: 'absolute',
        left: 14, // EXACT coordinate from spec
        top: 106, // EXACT coordinate from spec
    },
    cardSubLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#BBFBFB',
        letterSpacing: 0.5,
    },
    cardMainLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: '#FFFFFF',
        marginTop: 2,
    },

    // Audio Lab Styles - Dynamic height, 10px padding, 14px gaps, full width with 16px margins
    audioLabContainer: {
        borderRadius: 24,
        borderWidth: 5,
        borderColor: '#FFFFFF',
        marginHorizontal: 16,
        marginBottom: 20,
    },
    audioLabContent: {
        borderRadius: 19,
        overflow: 'hidden',
        paddingTop: 10,
        paddingHorizontal: 10,
        paddingBottom: 12, // 10px + 2px extra
    },
    audioLabTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    audioLabLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#C0C6EA',
    },
    audioLabHeadline: {
        fontSize: 22,
        fontWeight: '600',
        lineHeight: 28.5,
        letterSpacing: -0.28,
    },
    podcastButton: {
        height: 36,
        borderRadius: 40,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    podcastButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#FFFFFF',
    },

    // Library Styles
    librarySection: {
        marginBottom: 24,
    },
    libraryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 6,
    },
    libraryTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#1B1B1B',
    },
    allBooksButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    allBooksText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#8A8A8E', // EXACT from spec for "All Books"
    },
    arrowCircle: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#8A8A8E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    booksScroll: {
        paddingLeft: 20,
        paddingVertical: 10,
        gap: 20,
    },
    bookItem: {
    },
    bookCover: {
        width: 155, // EXACT from spec
        height: 231, // EXACT from spec
        borderRadius: 4,
    },
    bookTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1B1B1B',
        textAlign: 'center',
        marginTop: 10,
        width: 155,
    },

    // FAB Styles - EXACT positioning
    fabShadow: {
        position: 'absolute',
        bottom: 90, // Reduced by 20px
        right: 20, // EXACT from spec
    },
    fab: {
        width: 64, // EXACT 64x64
        height: 64,
        borderRadius: 32,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },

    // Navigation Dock Styles - EXACT Figma: 254.29px width, 5px padding
    // Premium Glass Fade
    bottomFadeContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: FADE_HEIGHT,
        overflow: 'hidden',
    },
});

export default HomeScreen;
