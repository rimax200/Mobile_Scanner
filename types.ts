export interface Book {
    id: string;
    title: string;
    coverUri: any;  // Can be require() or file path string
    pdfUri: string | 'sample';
}

export const SAMPLE_BOOK: Book = {
    id: 'sample-001',
    title: 'Computational Principles of Mobile Robotics',
    coverUri: require('./Assets/Book Cover.png'),
    pdfUri: 'sample',
};
