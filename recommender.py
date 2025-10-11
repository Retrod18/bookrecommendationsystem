import pandas as pd
from typing import List, Dict, Any, Optional

class BookRecommender:
    """
    Handles loading the final_book_dataset.csv, and providing recommendations
    based on genre or finding a genre by title.
    """
    def __init__(self, dataset_path: str):
        """Initializes the recommender by loading and preparing the dataset."""
        print("Initializing Recommender with final_book_dataset.csv...")
        try:
            self.df = self._load_and_prepare_data(dataset_path)
            self.unique_genres = self._get_unique_genres()
            print("Recommender initialized successfully.")
        except Exception as e:
            print(f"A critical error occurred during data loading: {e}")
            self.df = pd.DataFrame()
            self.unique_genres = []

    def _load_and_prepare_data(self, dataset_path: str) -> pd.DataFrame:
        """Loads and cleans the dataset from the provided path."""
        print(f"Loading dataset from: {dataset_path}")
        df = pd.read_csv(dataset_path, on_bad_lines='skip', engine='python')

        essential_columns = ['title', 'authors', 'average_rating', 'genre', 'summary']
        df = df[essential_columns]

        # Drop rows where essential data is missing
        df.dropna(subset=essential_columns, inplace=True)
        
        # Clean up title whitespace and ensure it's a string
        df['title'] = df['title'].astype(str).str.strip()
        
        return df

    def _get_unique_genres(self) -> List[str]:
        """Extracts a sorted list of unique genres from the dataset."""
        if self.df.empty:
            return []
        # Handles genres that might be comma-separated like "Fantasy, Fiction"
        all_genres = self.df['genre'].dropna().unique()
        unique_set = set(genre.strip() for entry in all_genres for genre in entry.split(','))
        return sorted(list(unique_set))

    def recommend_by_genre(self, genres_list: List[str], top_n: int = 5) -> List[Dict[str, Any]]:
        """Recommends top books based on a list of selected genres."""
        if self.df.empty or not genres_list:
            return []

        # Create a regex pattern to find any of the selected genres
        pattern = '|'.join(genres_list)
        # The na=False parameter ensures that any lingering non-string/NaN values are ignored
        mask = self.df['genre'].str.contains(pattern, case=False, na=False)
        
        filtered_books = self.df[mask]
        
        # Sort by rating and get the top N, avoiding duplicates
        recommendations = filtered_books.sort_values(by='average_rating', ascending=False).drop_duplicates(subset=['title']).head(top_n)
        
        return recommendations.to_dict(orient='records')

    def find_book_details_by_title(self, book_title: str) -> Optional[Dict[str, Any]]:
        """
        Finds a book's details (rating, summary, etc.) using a robust search.
        """
        if self.df.empty or not book_title:
            return None

        search_words = book_title.lower().split()

        for index, row in self.df.iterrows():
            title = row['title']
            
            if isinstance(title, str):
                title_lower = title.lower()
                
                if all(word in title_lower for word in search_words):
                    # Return a dictionary with the book's details
                    return {
                        'title': row['title'],
                        'authors': row['authors'],
                        'average_rating': row['average_rating'],
                        'genre': row['genre'],
                        'summary': row['summary']
                    }
        return None

    def recommend_similar_to_book(self, book_title: str, top_n: int = 5) -> List[Dict[str, Any]]:
        """
        Finds books with similar genres to the provided book title.
        """
        book_details = self.find_book_details_by_title(book_title)
        
        if not book_details:
            return [] # Return empty list if the original book is not found
            
        # Extract genres, handle cases with multiple comma-separated genres
        genres = [genre.strip() for genre in book_details['genre'].split(',')]
        
        # Get recommendations based on these genres
        # Get one extra in case the original book is included in the top results
        similar_books = self.recommend_by_genre(genres, top_n=top_n + 1) 
        
        # Filter out the original book from the recommendations
        recommendations = [
            book for book in similar_books if book['title'] != book_details['title']
        ]
        
        return recommendations[:top_n] # Return the top N results

