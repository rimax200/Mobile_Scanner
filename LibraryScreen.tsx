import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    FlatList,
    Image,
    Dimensions,
    ActivityIndicator,
} from 'react-native';
import { RootStackParamList } from './App';
import { MainTabParamList } from './MainTabNavigator';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Shadow } from 'react-native-shadow-2';
import { Book, SAMPLE_BOOKS, getBookCover } from './types';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

const LIBRARY_STORAGE_KEY = '@scanner_app_library_v2';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ArrowLeftIcon = ({ size = 24, color = "#1B1B1B" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M19 12H5M12 19l-7-7 7-7" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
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

const ListIcon = ({ size = 20, color = "#171717" }: { size?: number; color?: string }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
);

type LibraryScreenProps = {
    navigation: any;
};

const LibraryScreen: React.FC<LibraryScreenProps> = ({ navigation }) => {
    const [library, setLibrary] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    const loadLibrary = async () => {
        try {
            const stored = await AsyncStorage.getItem(LIBRARY_STORAGE_KEY);
            if (stored) {
                let parsedLibrary: Book[] = JSON.parse(stored);
                if (parsedLibrary.length === 1 && parsedLibrary[0].id === 'sample-001') {
                    parsedLibrary = SAMPLE_BOOKS;
                    await AsyncStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(parsedLibrary));
                }
                setLibrary(parsedLibrary);
            } else {
                setLibrary(SAMPLE_BOOKS);
            }
        } catch (error) {
            console.error('Error loading library:', error);
            setLibrary(SAMPLE_BOOKS);
        } finally {
            setIsLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadLibrary();
        }, [])
    );

    const renderBookItem = ({ item }: { item: Book }) => {
        const coverSource = getBookCover(item.coverUri);

        if (viewMode === 'grid') {
            return (
                <Pressable
                    style={styles.gridItem}
                    onPress={() => navigation.navigate('BookReader', {
                        bookId: item.id,
                        bookTitle: item.title,
                        pdfUri: item.pdfUri
                    })}
                >
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.06)'} offset={[0, 2]}>
                        <Image source={coverSource} style={styles.gridCover} />
                    </Shadow>
                    <Text style={styles.gridTitle} numberOfLines={2}>{item.title}</Text>
                </Pressable>
            );
        }

        return (
            <Pressable
                style={styles.listItem}
                onPress={() => navigation.navigate('BookReader', {
                    bookId: item.id,
                    bookTitle: item.title,
                    pdfUri: item.pdfUri
                })}
            >
                <Shadow distance={3} startColor={'rgba(0, 0, 0, 0.04)'} offset={[0, 1]}>
                    <Image source={coverSource} style={styles.listCover} />
                </Shadow>
                <View style={styles.listInfo}>
                    <Text style={styles.listTitle} numberOfLines={2}>{item.title}</Text>
                    <Text style={styles.listSubtitle}>PDF Document</Text>
                </View>
            </Pressable>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Text style={styles.title}>Library</Text>
                    <View style={styles.toggleContainer}>
                        <Pressable
                            onPress={() => setViewMode('grid')}
                            style={[styles.toggleButton, viewMode === 'grid' && styles.toggleButtonActive]}
                        >
                            <GridIcon size={18} color={viewMode === 'grid' ? '#FFFFFF' : '#8A8A8E'} />
                        </Pressable>
                        <Pressable
                            onPress={() => setViewMode('list')}
                            style={[styles.toggleButton, viewMode === 'list' && styles.toggleButtonActive]}
                        >
                            <ListIcon size={18} color={viewMode === 'list' ? '#FFFFFF' : '#8A8A8E'} />
                        </Pressable>
                    </View>
                </View>
                <Text style={styles.bookCount}>{library.length} {library.length === 1 ? 'Book' : 'Books'}</Text>
            </View>

            {isLoading ? (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color="#1971EF" />
                </View>
            ) : (
                <FlatList
                    data={library}
                    renderItem={renderBookItem}
                    keyExtractor={(item) => item.id}
                    key={viewMode} // Force re-render when switching modes
                    numColumns={viewMode === 'grid' ? 2 : 1}
                    contentContainerStyle={styles.listContent}
                    columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>Your library is empty</Text>
                        </View>
                    }
                />
            )}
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
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 34,
        fontWeight: 'bold',
        color: '#1B1B1B',
    },
    bookCount: {
        fontSize: 14,
        color: '#8A8A8E',
        fontWeight: '600',
        marginTop: -2,
    },
    toggleContainer: {
        flexDirection: 'row',
        backgroundColor: '#E5E5E5',
        borderRadius: 12,
        padding: 2,
    },
    toggleButton: {
        padding: 8,
        borderRadius: 10,
        width: 38,
        height: 38,
        justifyContent: 'center',
        alignItems: 'center',
    },
    toggleButtonActive: {
        backgroundColor: '#1971EF',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 120, // Space for nav bar
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Grid Styles
    gridRow: {
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    gridItem: {
        width: (SCREEN_WIDTH - 60) / 2,
        alignItems: 'center',
    },
    gridCover: {
        width: (SCREEN_WIDTH - 60) / 2,
        height: ((SCREEN_WIDTH - 60) / 2) * 1.5,
        borderRadius: 12,
    },
    gridTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1B1B1B',
        marginTop: 10,
        textAlign: 'center',
    },
    // List Styles
    listItem: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 12,
        marginBottom: 12,
        alignItems: 'center',
    },
    listCover: {
        width: 50,
        height: 75,
        borderRadius: 6,
    },
    listInfo: {
        flex: 1,
        marginLeft: 15,
    },
    listTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1B1B1B',
    },
    listSubtitle: {
        fontSize: 13,
        color: '#8A8A8E',
        marginTop: 4,
    },
    emptyContainer: {
        marginTop: 100,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 16,
        color: '#8A8A8E',
    }
});

export default LibraryScreen;
