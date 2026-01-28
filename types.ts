export interface Book {
    id: string;
    title: string;
    coverUri: string | any; // Can be a "sample:X" key, a require() result, or a file path
    pdfUri: string | 'sample';
}

// Helper to resolve cover images
export const getBookCover = (coverUri: any) => {
    if (typeof coverUri === 'string' && coverUri.startsWith('sample:')) {
        switch (coverUri) {
            case 'sample:1': return require('./Assets/BookCover1.png');
            case 'sample:2': return require('./Assets/BookCover2.png');
            case 'sample:3': return require('./Assets/BookCover3.png');
            case 'sample:4': return require('./Assets/BookCover4.png');
            default: return require('./Assets/BookCover1.png');
        }
    }
    return typeof coverUri === 'string' ? { uri: coverUri } : coverUri;
};

export const SAMPLE_BOOKS: Book[] = [
    {
        id: 'sample-001',
        title: 'Computational Principles of Mobile Robotics',
        coverUri: 'sample:1',
        pdfUri: 'sample',
    },
    {
        id: 'sample-002',
        title: 'Deep Learning Specialization',
        coverUri: 'sample:2',
        pdfUri: 'sample',
    },
    {
        id: 'sample-003',
        title: 'Artificial Intelligence: A Modern Approach',
        coverUri: 'sample:3',
        pdfUri: 'sample',
    },
    {
        id: 'sample-004',
        title: 'The Design of Everyday Things',
        coverUri: 'sample:4',
        pdfUri: 'sample',
    }
];
