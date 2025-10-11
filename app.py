import streamlit as st
from recommender import BookRecommender

# --- Page Configuration ---
st.set_page_config(
    page_title="Book Recommendation Engine",
    page_icon="📚",
    layout="wide"
)

# --- Helper Functions ---
@st.cache_resource
def load_recommender():
    """Loads the recommender object and caches it for performance."""
    return BookRecommender('final_book_dataset.csv')

def display_book(book, header=""):
    """Helper function to display book details in a consistent format."""
    if header:
        st.subheader(header)
    
    st.markdown(f"**Title:** {book['title']}")
    st.markdown(f"**Author(s):** {book['authors']}")
    st.markdown(f"**Average Rating:** {book['average_rating']} ⭐")
    st.markdown(f"**Genre(s):** {book['genre']}")
    with st.expander("Read Summary"):
        st.write(book['summary'])
    st.divider()

# --- Main App ---
st.title("📚 Book Recommendation Engine")
st.write("Discover your next favorite book!")

# Load the recommender object
recommender = load_recommender()

# Create two tabs for the different features
tab1, tab2 = st.tabs(["Recommend by Title", "Recommend by Genre"])

# --- Tab 1: Recommend by Title ---
with tab1:
    st.header("Find a Book and Get Similar Recommendations")
    
    # User input for book title
    title_input = st.text_input("Enter a book title you like:", placeholder="e.g., gravity rainbow")
    
    if st.button("Search for Book", key="search_title"):
        if title_input:
            # Find the details of the book the user searched for
            book_details = recommender.find_book_details_by_title(title_input)
            
            if book_details:
                # Display the details of the found book
                display_book(book_details, header="Your Searched Book:")
                
                # Get and display recommendations for similar books
                st.header("Similar Books You Might Like...")
                similar_books = recommender.recommend_similar_to_book(title_input)
                
                if similar_books:
                    for book in similar_books:
                        display_book(book)
                else:
                    st.warning("Could not find any similar books.")
            else:
                st.error("Sorry, that book could not be found in our dataset. Please check the spelling or try another title.")
        else:
            st.warning("Please enter a book title.")

# --- Tab 2: Recommend by Genre ---
with tab2:
    st.header("Get Recommendations Based on Your Favorite Genres")
    
    # User input for genres using a multi-select box
    selected_genres = st.multiselect(
        "Choose one or more genres:",
        options=recommender.unique_genres
    )
    
    if st.button("Get Recommendations", key="search_genre"):
        if selected_genres:
            recommendations = recommender.recommend_by_genre(selected_genres)
            if recommendations:
                st.subheader(f"Top 5 Recommendations for You:")
                for book in recommendations:
                    display_book(book)
            else:
                st.warning("No books found for the selected genres.")
        else:
            st.warning("Please select at least one genre.")

