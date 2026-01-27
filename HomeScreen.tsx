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
import { Book, SAMPLE_BOOK } from './types';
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
const FADE_HEIGHT = 100;        // Total height of the fade container
const BACKGROUND_COLOR = '#F2F2F2'; // Should match app background
const LIBRARY_STORAGE_KEY = '@scanner_app_library';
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

const HomeIcon = ({ size = 25, color = "#171717" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 25 25" fill="none">
        <Path
            d="M18.2859 3.04785C17.4777 3.04785 16.7025 3.36894 16.131 3.94048C15.5594 4.51202 15.2383 5.28719 15.2383 6.09547V18.2859C15.2383 19.0942 15.5594 19.8694 16.131 20.4409C16.7025 21.0125 17.4777 21.3336 18.2859 21.3336C19.0942 21.3336 19.8694 21.0125 20.4409 20.4409C21.0125 19.8694 21.3336 19.0942 21.3336 18.2859C21.3336 17.4777 21.0125 16.7025 20.4409 16.131C19.8694 15.5594 19.0942 15.2383 18.2859 15.2383H6.09547C5.28719 15.2383 4.51202 15.5594 3.94048 16.131C3.36894 16.7025 3.04785 17.4777 3.04785 18.2859C3.04785 19.0942 3.36894 19.8694 3.94048 20.4409C4.51202 21.0125 5.28719 21.3336 6.09547 21.3336C6.90375 21.3336 7.67892 21.0125 8.25046 20.4409C8.822 19.8694 9.14309 19.0942 9.14309 18.2859V6.09547C9.14309 5.28719 8.822 4.51202 8.25046 3.94048C7.67892 3.36894 6.90375 3.04785 6.09547 3.04785C5.28719 3.04785 4.51202 3.36894 3.94048 3.94048C3.36894 4.51202 3.04785 5.28719 3.04785 6.09547C3.04785 6.90375 3.36894 7.67892 3.94048 8.25046C4.51202 8.822 5.28719 9.14309 6.09547 9.14309H18.2859C19.0942 9.14309 19.8694 8.822 20.4409 8.25046C21.0125 7.67892 21.3336 6.90375 21.3336 6.09547C21.3336 5.28719 21.0125 4.51202 20.4409 3.94048C19.8694 3.36894 19.0942 3.04785 18.2859 3.04785Z"
            stroke={color}
            strokeWidth="2.28571"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

const LibraryIcon = ({ size = 19, color = "#171717" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size / (19 / 25)} viewBox="0 0 19 25" fill="none">
        <Path
            d="M3.22942 24.3125C2.16139 24.3125 1.35621 24.0441 0.813896 23.5073C0.271578 22.9705 0.000419617 22.1709 0.000419617 21.1084V9.02246C0.000419617 7.96549 0.271578 7.16862 0.813896 6.63184C1.35621 6.09505 2.16139 5.82666 3.22942 5.82666H15.249C16.3225 5.82666 17.1305 6.09782 17.6728 6.64014C18.2151 7.17692 18.4863 7.97103 18.4863 9.02246V21.1084C18.4863 22.1654 18.2262 22.9622 17.706 23.499C17.1858 24.0413 16.4526 24.3125 15.5063 24.3125H3.22942ZM2.21673 4.02539C2.28313 3.61589 2.42701 3.29769 2.64837 3.0708C2.86972 2.84391 3.20729 2.73047 3.66106 2.73047H14.8256C15.2794 2.73047 15.617 2.84391 15.8383 3.0708C16.0597 3.29769 16.2008 3.61589 16.2617 4.02539H2.21673ZM4.018 1.20312C4.04567 0.815755 4.17018 0.519694 4.39153 0.314941C4.61289 0.104655 4.93385 -0.000488281 5.35442 -0.000488281H13.124C13.5445 -0.000488281 13.8655 0.104655 14.0868 0.314941C14.3137 0.519694 14.4382 0.815755 14.4604 1.20312H4.018Z"
            fill={color}
        />
    </Svg>
);

const GridIcon = ({ size = 20, color = "#171717" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
        <Path
            d="M1.9096 8.84082C1.27874 8.84082 0.802828 8.68311 0.481865 8.36768C0.160901 8.05225 0.000419617 7.56527 0.000419617 6.90674V1.93457C0.000419617 1.27604 0.160901 0.789062 0.481865 0.473633C0.802828 0.158203 1.27874 0.000488281 1.9096 0.000488281H6.93987C7.57073 0.000488281 8.04664 0.158203 8.36761 0.473633C8.68857 0.789062 8.84905 1.27604 8.84905 1.93457V6.90674C8.84905 7.56527 8.68857 8.05225 8.36761 8.36768C8.04664 8.68311 7.57073 8.84082 6.93987 8.84082H1.9096ZM12.5761 8.84082C11.9397 8.84082 11.461 8.68311 11.1401 8.36768C10.8246 8.05225 10.6669 7.56527 10.6669 6.90674V1.93457C10.6669 1.27604 10.8246 0.789062 11.1401 0.473633C11.461 0.158203 11.9397 0.000488281 12.5761 0.000488281H17.6064C18.2372 0.000488281 18.7131 0.158203 19.0341 0.473633C19.3551 0.789062 19.5156 1.27604 19.5156 1.93457V6.90674C19.5156 7.56527 19.3551 8.05225 19.0341 8.36768C18.7131 8.68311 18.2372 8.84082 17.6064 8.84082H12.5761ZM1.9096 19.5073C1.27874 19.5073 0.802828 19.3496 0.481865 19.0342C0.160901 18.7188 0.000419617 18.2318 0.000419617 17.5732V12.6011C0.000419617 11.9425 0.160901 11.4556 0.481865 11.1401C0.802828 10.8192 1.27874 10.6587 1.9096 10.6587H6.93987C7.57073 10.6587 8.04664 10.8192 8.36761 11.1401C8.68857 11.4556 8.84905 11.9425 8.84905 12.6011V17.5732C8.84905 18.2318 8.68857 18.7188 8.36761 19.0342C8.04664 19.3496 7.57073 19.5073 6.93987 19.5073H1.9096ZM12.5761 19.5073C11.9397 19.5073 11.461 19.3496 11.1401 19.0342C10.8246 18.7188 10.6669 18.2318 10.6669 17.5732V12.6011C10.6669 11.9425 10.8246 11.4556 11.1401 11.1401C11.461 10.8192 11.9397 10.6587 12.5761 10.6587H17.6064C18.2372 10.6587 18.7131 10.8192 19.0341 11.1401C19.3551 11.4556 19.5156 11.9425 19.5156 12.6011V17.5732C19.5156 18.2318 19.3551 18.7188 19.0341 19.0342C18.7131 19.3496 18.2372 19.5073 17.6064 19.5073H12.5761Z"
            fill={color}
        />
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type HomeScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
    const [library, setLibrary] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);

    // Load library from AsyncStorage on mount
    useEffect(() => {
        loadLibrary();
    }, []);

    const loadLibrary = async () => {
        try {
            const stored = await AsyncStorage.getItem(LIBRARY_STORAGE_KEY);
            if (stored) {
                const parsedLibrary: Book[] = JSON.parse(stored);
                setLibrary(parsedLibrary);
            } else {
                // First launch - initialize with sample book
                const initialLibrary = [SAMPLE_BOOK];
                await AsyncStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(initialLibrary));
                setLibrary(initialLibrary);
            }
        } catch (error) {
            console.error('Error loading library:', error);
            setLibrary([SAMPLE_BOOK]);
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

            {/* Floating Navigation Dock */}
            <Shadow
                distance={20}
                startColor={'rgba(0, 0, 0, 0.05)'}
                offset={[0, 20]}
                containerStyle={styles.navDockShadow}
            >
                <View style={styles.navDock}>
                    <TouchableOpacity style={styles.navItemActive} activeOpacity={0.8}>
                        <HomeIcon size={24} color="#171717" />
                        <Text style={styles.navTextActive}>Home</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.navItem} activeOpacity={0.8} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <LibraryIcon size={24} color="#171717" />
                        <Text style={styles.navText}>Library</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.navItem} activeOpacity={0.8} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <GridIcon size={24} color="#171717" />
                        <Text style={styles.navText}>Study Hub</Text>
                    </TouchableOpacity>
                </View>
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

// Book Item Component
const BookItem: React.FC<{ book: Book; onPress: () => void }> = ({ book, onPress }) => {
    const coverSource = book.id === 'sample-001'
        ? book.coverUri as any  // This is require('./Assets/Book Cover.png')
        : { uri: book.coverUri };  // This is a file path

    return (
        <TouchableOpacity style={styles.bookItem} onPress={onPress} activeOpacity={0.7}>
            <Shadow
                distance={8}
                startColor={'rgba(0, 0, 0, 0.08)'}
                offset={[0, 3]}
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
    navDockShadow: {
        position: 'absolute',
        bottom: 20,
        alignSelf: 'center',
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
    navTextActive: {
        fontSize: 11,
        fontWeight: '600',
        color: '#171717',
        marginTop: 3,
    },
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
