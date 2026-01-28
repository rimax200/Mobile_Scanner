import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    StatusBar,
    Animated as RNAnimated,
    FlatList,
    LayoutChangeEvent,
    Pressable,
    TouchableWithoutFeedback,
    TextInput,
} from 'react-native';
import { useFonts, TiroDevanagariSanskrit_400Regular } from '@expo-google-fonts/tiro-devanagari-sanskrit';
import { Shadow } from 'react-native-shadow-2';
import Svg, { Path } from 'react-native-svg';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { GestureHandlerRootView, TapGestureHandler, State } from 'react-native-gesture-handler';
import { ENABLE_NATIVE_FEATURES } from './config';

// Conditional imports for native features
let extractText: any;
let Pdf: any;

if (ENABLE_NATIVE_FEATURES) {
    extractText = require('expo-pdf-text-extract').extractText;
    Pdf = require('react-native-pdf').default;
}


// Mock book content - realistic academic text
const MOCK_BOOK_CONTENT = `The ledger didn't care for excuses. It sat on the mahogany desk, a cold record of every winter frost and every summer glut. Elias traced the ink of the fifth year—1,156. The number looked heavy, etched deeper into the parchment than the meager 694 that had nearly broken them at the start.

To the creditors, the dip in the third year was a crack in the foundation, a reason to doubt the mortar. But Elias remembered Year Three differently. It wasn't a failure; it was the season they stopped to reinforce the hull. While the world saw the numbers drop to 720, Elias saw the sweat of men tightening iron bolts and the smell of fresh tar. Year Three was the silence before a rhythmic pounding; it was the indrawn breath of a man about to sprint.

He looked out at the harbor, where the grey Atlantic churned against the stone piers. The townspeople only saw the high water or the mud of the low tide. They didn't understand that the ocean was a single, breathing thing always moving, even when it seemed to be retreating.

"The averages lie," he whispered to the empty room. Numbers were snapshots, frozen moments that couldn't capture the arc of a story. The creditors wanted certainty, a straight line climbing forever upward. But Elias knew better. Growth wasn't linear. It was tidal.

The robotics lab hummed with the sound of servos and actuators. Dr. Sarah Chen adjusted the parameters on her terminal, watching as the autonomous vehicle navigated through the obstacle course. The principles were elegant in their simplicity: localization, mapping, path planning. Yet the implementation required a delicate balance of sensor fusion and computational efficiency.

Mobile robotics demanded more than theoretical understanding. It required an intuition for how machines perceived their environment, how uncertainty propagated through sensor readings, how control algorithms adapted to dynamic conditions. The SLAM algorithm running on her prototype was a testament to decades of research, distilling complex mathematical frameworks into real-time decision-making.

She observed the robot pause at an intersection, its LIDAR scanner sweeping the corridor. The particle filter was converging, the probability distribution narrowing as new measurements arrived. This was the beauty of probabilistic robotics—embracing uncertainty rather than fighting it, using Bayesian inference to refine beliefs about the world.

The path planner kicked in, calculating the optimal trajectory through the configuration space. A* search with dynamic programming, weighing the cost of each potential move against the estimated distance to the goal. The robot pivoted smoothly, its differential drive system executing the planned motion with precision.

Computational principles weren't just abstract concepts in textbooks. They were the foundation of autonomous systems that would reshape industries, from warehouse logistics to planetary exploration. Every line of code, every algorithm, every sensor calibration contributed to a larger vision of machines that could navigate, learn, and adapt.

Dr. Chen smiled as the robot completed its run, parking itself at the designated endpoint. The odometry error was within acceptable bounds, the map reconstruction accurate to within centimeters. Tomorrow they would test outdoor navigation, where GPS uncertainty and uneven terrain would challenge every assumption. But tonight, the lab was quiet except for the soft whir of cooling fans and the satisfaction of progress.`;

// X Icon Component
const XIcon = ({ size = 14, color = '#89898D' }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
            d="M18 6L6 18M6 6l12 12"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </Svg>
);

type RootStackParamList = {
    Home: undefined;
    BookReader: { bookId: string; bookTitle: string; pdfUri: string | 'sample' };
};

type BookReaderScreenProps = {
    navigation: NativeStackNavigationProp<RootStackParamList, 'BookReader'>;
    route: { params: { bookId: string; bookTitle: string; pdfUri: string | 'sample' } };
};

interface Page {
    pageNumber: number;
    content: string;
}

const BookReaderScreen: React.FC<BookReaderScreenProps> = ({ navigation, route }) => {
    const { bookTitle, pdfUri } = route.params;
    const [fontsLoaded] = useFonts({ TiroDevanagariSanskrit_400Regular });

    const [pages, setPages] = useState<Page[]>([]);
    const [currentPage, setCurrentPage] = useState(0);
    const [navVisible, setNavVisible] = useState(true);
    const [isLoadingPdf, setIsLoadingPdf] = useState(false);
    const [bookContent, setBookContent] = useState('');
    const navOpacity = useRef(new RNAnimated.Value(1)).current;
    const hideTimerRef = useRef<NodeJS.Timeout | null>(null);
    const flatListRef = useRef<FlatList>(null);

    const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
    const HORIZONTAL_PADDING = 20;
    const HEADER_FOOTER_HEIGHT = 50;
    const CONTENT_WIDTH = SCREEN_WIDTH - (HORIZONTAL_PADDING * 2);
    const CONTENT_HEIGHT = SCREEN_HEIGHT - (HEADER_FOOTER_HEIGHT * 2) - 40;

    // Hide status bar
    useEffect(() => {
        StatusBar.setHidden(true);
        return () => StatusBar.setHidden(false);
    }, []);

    // Extract PDF text or use sample content
    useEffect(() => {
        const loadContent = async () => {
            if (pdfUri === 'sample') {
                // Virtual book - use mock content
                setBookContent(MOCK_BOOK_CONTENT);
                setIsLoadingPdf(false);
            } else if (ENABLE_NATIVE_FEATURES) {
                // Physical PDF - extract text (only if native features enabled)
                try {
                    setIsLoadingPdf(true);
                    const text = await extractText(pdfUri);
                    setBookContent(text || 'No text content found in this PDF.');
                    setIsLoadingPdf(false);
                } catch (error) {
                    console.error('Error extracting PDF text:', error);
                    setBookContent('Failed to extract text from PDF.');
                    setIsLoadingPdf(false);
                }
            } else {
                // Native features disabled - show placeholder
                setBookContent('PDF viewing requires a development build. Enable ENABLE_NATIVE_FEATURES in config.ts');
                setIsLoadingPdf(false);
            }
        };

        loadContent();
    }, [pdfUri]);

    // Dynamic pagination calculation
    useEffect(() => {
        if (!fontsLoaded || isLoadingPdf || !bookContent) return;

        const words = bookContent.split(' ');
        const calculatedPages: Page[] = [];
        let currentPageContent = '';
        let currentPageNumber = 1;
        let estimatedHeight = 0;
        const LINE_HEIGHT = 26;
        const FONT_SIZE = 17;
        const CHARS_PER_LINE = Math.floor(CONTENT_WIDTH / (FONT_SIZE * 0.5)); // Rough estimate
        const LINES_PER_PAGE = Math.floor(CONTENT_HEIGHT / LINE_HEIGHT);

        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            const testContent = currentPageContent + (currentPageContent ? ' ' : '') + word;
            const estimatedLines = Math.ceil(testContent.length / CHARS_PER_LINE);

            if (estimatedLines > LINES_PER_PAGE) {
                // Page is full, save it and start new page
                calculatedPages.push({
                    pageNumber: currentPageNumber,
                    content: currentPageContent.trim(),
                });
                currentPageContent = word;
                currentPageNumber++;
            } else {
                currentPageContent = testContent;
            }
        }

        // Add the last page
        if (currentPageContent.trim()) {
            calculatedPages.push({
                pageNumber: currentPageNumber,
                content: currentPageContent.trim(),
            });
        }

        setPages(calculatedPages);
    }, [fontsLoaded, bookContent, isLoadingPdf, CONTENT_WIDTH, CONTENT_HEIGHT]);

    // Auto-hide navigation logic
    const resetHideTimer = () => {
        if (hideTimerRef.current) {
            clearTimeout(hideTimerRef.current);
        }
        hideTimerRef.current = setTimeout(() => {
            hideNavigation();
        }, 6000);
    };

    const showNavigation = () => {
        setNavVisible(true);
        RNAnimated.timing(navOpacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
        }).start();
        resetHideTimer();
    };

    const hideNavigation = () => {
        RNAnimated.timing(navOpacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
        }).start(() => setNavVisible(false));
    };

    const handleScreenTap = () => {
        if (navVisible) {
            if (hideTimerRef.current) {
                clearTimeout(hideTimerRef.current);
            }
            hideNavigation();
        } else {
            showNavigation();
        }
    };

    useEffect(() => {
        resetHideTimer();
        return () => {
            if (hideTimerRef.current) {
                clearTimeout(hideTimerRef.current);
            }
        };
    }, []);

    const handlePageChange = (index: number) => {
        if (index !== currentPage) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        setCurrentPage(index);
        if (navVisible) {
            resetHideTimer();
        }
    };

    const handleBackPress = () => {
        if (currentPage === 0) {
            navigation.goBack();
        } else {
            flatListRef.current?.scrollToIndex({ index: 0, animated: true });
        }
    };

    // Shimmer Loading Component (Standard Animated version to avoid Worklets issue)
    const ShimmerLoading = () => {
        const shimmerAnim = useRef(new RNAnimated.Value(0.3)).current;

        useEffect(() => {
            const startAnimation = () => {
                RNAnimated.loop(
                    RNAnimated.sequence([
                        RNAnimated.timing(shimmerAnim, {
                            toValue: 0.7,
                            duration: 800,
                            useNativeDriver: true,
                        }),
                        RNAnimated.timing(shimmerAnim, {
                            toValue: 0.3,
                            duration: 800,
                            useNativeDriver: true,
                        }),
                    ])
                ).start();
            };

            startAnimation();
        }, [shimmerAnim]);

        return (
            <View style={styles.loadingContainer}>
                <RNAnimated.Text style={[styles.loadingText, { opacity: shimmerAnim }]}>
                    Loading...
                </RNAnimated.Text>
            </View>
        );
    };

    if (!fontsLoaded || (pdfUri === 'sample' && pages.length === 0) || isLoadingPdf) {
        return <ShimmerLoading />;
    }

    const renderPage = ({ item }: { item: Page }) => (
        <View style={styles.pageContainer}>
            <View style={styles.pageContent}>
                {/* Header - tappable for menu toggle */}
                <Pressable onPress={handleScreenTap}>
                    <Text style={styles.header} suppressHighlighting>
                        {bookTitle}
                    </Text>
                </Pressable>

                {/* Body Content - Gesture simultaneity for tap and selection */}
                <TapGestureHandler
                    onHandlerStateChange={({ nativeEvent }) => {
                        if (nativeEvent.state === State.ACTIVE) {
                            handleScreenTap();
                        }
                    }}
                    maxDurationMs={250}
                    shouldCancelWhenOutside={true}
                >
                    <View style={{ flex: 1 }} pointerEvents="box-none">
                        <TextInput
                            style={styles.bodyText}
                            value={item.content}
                            multiline={true}
                            editable={false}
                            scrollEnabled={false}
                            selectionColor="#8A8A8E4D"
                            allowFontScaling={false}
                            textAlignVertical="top"
                        />
                    </View>
                </TapGestureHandler>

                {/* Footer - tappable for menu toggle */}
                <Pressable onPress={handleScreenTap}>
                    <Text style={styles.footer} suppressHighlighting>
                        {item.pageNumber}
                    </Text>
                </Pressable>
            </View>
        </View>
    );

    return (
        <GestureHandlerRootView style={styles.container}>
            {pdfUri === 'sample' ? (
                <FlatList
                    ref={flatListRef}
                    data={pages}
                    renderItem={renderPage}
                    keyExtractor={(item) => item.pageNumber.toString()}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    scrollEnabled={true}
                    onMomentumScrollEnd={(event) => {
                        const index = Math.round(event.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                        handlePageChange(index);
                    }}
                    getItemLayout={(data, index) => ({
                        length: SCREEN_WIDTH,
                        offset: SCREEN_WIDTH * index,
                        index,
                    })}
                    initialScrollIndex={0}
                    removeClippedSubviews={true}
                    maxToRenderPerBatch={3}
                    windowSize={3}
                />
            ) : ENABLE_NATIVE_FEATURES ? (
                <Pdf
                    source={{ uri: pdfUri, cache: true }}
                    style={styles.pdf}
                    onPageChanged={(page: number) => {
                        handlePageChange(page - 1);
                    }}
                    onPageSingleTap={handleScreenTap}
                    enablePaging={true}
                    horizontal={true}
                    trustAllCerts={false}
                />
            ) : (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>
                        PDF viewing requires a development build
                    </Text>
                </View>
            )}

            {/* Back Button with Auto-Hide */}
            {navVisible && (
                <RNAnimated.View style={[styles.backButtonContainer, { opacity: navOpacity }]}>
                    <Shadow
                        distance={40}
                        startColor={'rgba(0, 0, 0, 0.08)'}
                        offset={[0, 10]}
                        containerStyle={styles.backButtonShadow}
                    >
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={handleBackPress}
                            activeOpacity={0.8}
                        >
                            <XIcon size={22} color="#89898D" />
                        </TouchableOpacity>
                    </Shadow>
                </RNAnimated.View>
            )}
        </GestureHandlerRootView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    pdf: {
        flex: 1,
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
        backgroundColor: '#FFFFFF',
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 17,
        color: '#2A2A37',
        fontFamily: 'Georgia',
    },
    pageContainer: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
        paddingHorizontal: 20,
    },
    pageContent: {
        flex: 1,
        justifyContent: 'space-between',
        paddingTop: 70,
        paddingBottom: 50,
    },
    header: {
        fontFamily: 'SF Pro',
        fontWeight: '600',
        fontSize: 15,
        color: '#8A8A8E',
        textAlign: 'center',
        marginTop: 15,
    },
    bodyText: {
        fontFamily: 'TiroDevanagariSanskrit_400Regular',
        fontSize: 17,
        color: '#2A2A37',
        lineHeight: 26,
        flex: 1,
        marginTop: 25,
        marginBottom: 20,
    },
    footer: {
        fontFamily: 'SF Pro',
        fontWeight: '600',
        fontSize: 15,
        color: '#8A8A8E',
        textAlign: 'center',
    },
    backButtonContainer: {
        position: 'absolute',
        top: 70,
        left: 20,
    },
    backButtonShadow: {
        // Shadow container
    },
    backButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default BookReaderScreen;
