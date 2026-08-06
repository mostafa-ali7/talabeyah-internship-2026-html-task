interface Post {
    userId: number;
    id: number;
    title: string;
    body: string;
}

const POSTS_API_URL = "https://jsonplaceholder.typicode.com/posts";
const POSTS_PER_PAGE = 10;
const SEARCH_DEBOUNCE_MS = 300;

const postsContainerElement = document.querySelector<HTMLElement>(".posts-page__content");
const actionsContainerElement = document.querySelector<HTMLElement>(".posts-page__actions");
const searchInputElement = document.querySelector<HTMLInputElement>(".posts-page__search-input");

if (!postsContainerElement) {
    throw new Error("Posts container not found.");
}

if (!actionsContainerElement) {
    throw new Error("Posts actions container not found.");
}

if (!searchInputElement) {
    throw new Error("Posts search input not found.");
}

const postsContainer = postsContainerElement;
const actionsContainer = actionsContainerElement;
const searchInput = searchInputElement;

let currentPage = 1;
let hasMorePosts = true;
let isLoadingMore = false;
let loadMoreButton: HTMLButtonElement | null = null;
let searchDebounceTimer: number | null = null;
let activeRequestId = 0;

function renderLoading(container: HTMLElement): void {
    const loadingState = document.createElement("div");
    loadingState.className = "posts-page__loading";

    const spinner = document.createElement("div");
    spinner.className = "posts-page__spinner";
    spinner.setAttribute("aria-hidden", "true");

    const loadingText = document.createElement("p");
    loadingText.className = "posts-page__loading-text";
    loadingText.textContent = "Loading posts...";

    const skeletonList = document.createElement("div");
    skeletonList.className = "posts-page__skeleton-list";

    for (let i = 0; i < 4; i++) {
        const skeletonLine = document.createElement("div");
        skeletonLine.className = "posts-page__skeleton-line";
        skeletonList.appendChild(skeletonLine);
    }

    loadingState.append(spinner, loadingText, skeletonList);

    container.innerHTML = "";
    container.appendChild(loadingState);
}

function renderError(container: HTMLElement): void {
    const errorState = document.createElement("div");
    errorState.className = "posts-page__error-state";

    const errorCard = document.createElement("div");
    errorCard.className = "posts-page__error-card";
    errorCard.setAttribute("role", "alert");

    const errorTitle = document.createElement("p");
    errorTitle.className = "posts-page__error-title";
    errorTitle.textContent = "Something went wrong";

    const errorMessage = document.createElement("p");
    errorMessage.className = "posts-page__error-message";
    errorMessage.textContent = "Failed to fetch posts. Please try again.";

    errorCard.append(errorTitle, errorMessage);

    const retryButton = document.createElement("button");
    retryButton.type = "button";
    retryButton.className = "posts-page__retry-button";
    retryButton.textContent = "Retry";
    retryButton.addEventListener("click", () => {
        const searchTerm = searchInput.value.trim();

        if (searchTerm.length > 0) {
            void searchPosts(searchTerm);
            return;
        }

        void loadInitialPosts();
    });

    container.innerHTML = "";
    errorState.append(errorCard, retryButton);
    container.appendChild(errorState);
}

function renderPosts(container: HTMLElement, posts: Post[], shouldAppend: boolean): void {
    if (!shouldAppend) {
        container.innerHTML = "";
    }

    for (const post of posts) {
        const postArticle = document.createElement("article");
        postArticle.className = "posts-page__post-card";

        const postTitle = document.createElement("h2");
        postTitle.className = "posts-page__post-title";
        postTitle.textContent = post.title;

        const postBody = document.createElement("p");
        postBody.className = "posts-page__post-body";
        postBody.textContent = post.body;

        postArticle.append(postTitle, postBody);
        container.appendChild(postArticle);
    }
}

function renderNoSearchResults(container: HTMLElement, searchTerm: string): void {
    const emptyState = document.createElement("p");
    emptyState.className = "posts-page__empty-state";
    emptyState.textContent = `No posts found for "${searchTerm}".`;

    container.innerHTML = "";
    container.appendChild(emptyState);
}

async function fetchPosts(page: number, limit: number): Promise<Post[]> {
    const response = await fetch(`${POSTS_API_URL}?_page=${page}&_limit=${limit}`);

    if (!response.ok) {
        throw new Error("Network response was not successful.");
    }

    const posts: Post[] = await response.json();
    return posts;
}

async function fetchAllPosts(): Promise<Post[]> {
    const response = await fetch(POSTS_API_URL);

    if (!response.ok) {
        throw new Error("Network response was not successful.");
    }

    const posts: Post[] = await response.json();
    return posts;
}

function filterPostsByTerm(posts: Post[], searchTerm: string): Post[] {
    const normalizedSearchTerm = searchTerm.toLowerCase();

    return posts.filter((post) => {
        const titleMatches = post.title.toLowerCase().includes(normalizedSearchTerm);
        const bodyMatches = post.body.toLowerCase().includes(normalizedSearchTerm);
        return titleMatches || bodyMatches;
    });
}

function getNextRequestId(): number {
    activeRequestId += 1;
    return activeRequestId;
}

function isSearchActive(): boolean {
    return searchInput.value.trim().length > 0;
}

function getLoadMoreButton(): HTMLButtonElement {
    if (!loadMoreButton) {
        loadMoreButton = document.createElement("button");
        loadMoreButton.type = "button";
        loadMoreButton.className = "posts-page__load-more-button";
        loadMoreButton.textContent = "Load more";
        loadMoreButton.addEventListener("click", () => {
            void loadMorePosts();
        });
    }

    return loadMoreButton;
}

function renderLoadMoreButton(): void {
    actionsContainer.innerHTML = "";

    if (!hasMorePosts || isSearchActive()) {
        return;
    }

    const button = getLoadMoreButton();
    button.disabled = false;
    button.textContent = "Load more";
    actionsContainer.appendChild(button);
}

function showLoadMoreError(): void {
    const errorText = document.createElement("p");
    errorText.className = "posts-page__actions-error";
    errorText.textContent = "Could not load more posts. Please try again.";

    actionsContainer.appendChild(errorText);
}

function setLoadMoreButtonLoading(loading: boolean): void {
    const button = getLoadMoreButton();
    button.disabled = loading;
    button.textContent = loading ? "Loading..." : "Load more";
}

async function loadInitialPosts(): Promise<void> {
    const requestId = getNextRequestId();
    currentPage = 1;
    hasMorePosts = true;
    actionsContainer.innerHTML = "";
    renderLoading(postsContainer);

    try {
        const posts = await fetchPosts(currentPage, POSTS_PER_PAGE);

        if (requestId !== activeRequestId) {
            return;
        }

        renderPosts(postsContainer, posts, false);
        hasMorePosts = posts.length === POSTS_PER_PAGE;
        currentPage += 1;
        renderLoadMoreButton();
    } catch (error) {
        if (requestId !== activeRequestId) {
            return;
        }

        renderError(postsContainer);
        actionsContainer.innerHTML = "";
        console.error(error);
    }
}

async function loadMorePosts(): Promise<void> {
    if (!hasMorePosts || isLoadingMore || isSearchActive()) {
        return;
    }

    const requestId = getNextRequestId();
    isLoadingMore = true;
    actionsContainer.innerHTML = "";
    setLoadMoreButtonLoading(true);
    actionsContainer.appendChild(getLoadMoreButton());

    try {
        const posts = await fetchPosts(currentPage, POSTS_PER_PAGE);

        if (requestId !== activeRequestId) {
            return;
        }

        renderPosts(postsContainer, posts, true);

        hasMorePosts = posts.length === POSTS_PER_PAGE;

        if (hasMorePosts) {
            currentPage += 1;
        }

        renderLoadMoreButton();
    } catch (error) {
        if (requestId !== activeRequestId) {
            return;
        }

        setLoadMoreButtonLoading(false);
        actionsContainer.appendChild(getLoadMoreButton());
        showLoadMoreError();
        console.error(error);
    } finally {
        isLoadingMore = false;
    }
}

async function searchPosts(searchTerm: string): Promise<void> {
    const requestId = getNextRequestId();
    actionsContainer.innerHTML = "";
    hasMorePosts = false;
    renderLoading(postsContainer);

    try {
        const posts = await fetchAllPosts();

        if (requestId !== activeRequestId) {
            return;
        }

        const filteredPosts = filterPostsByTerm(posts, searchTerm);

        if (filteredPosts.length === 0) {
            renderNoSearchResults(postsContainer, searchTerm);
            return;
        }

        renderPosts(postsContainer, filteredPosts, false);
    } catch (error) {
        if (requestId !== activeRequestId) {
            return;
        }

        renderError(postsContainer);
        console.error(error);
    }
}

searchInput.addEventListener("input", () => {
    if (searchDebounceTimer !== null) {
        window.clearTimeout(searchDebounceTimer);
    }

    searchDebounceTimer = window.setTimeout(() => {
        const searchTerm = searchInput.value.trim();

        if (searchTerm.length === 0) {
            void loadInitialPosts();
            return;
        }

        void searchPosts(searchTerm);
    }, SEARCH_DEBOUNCE_MS);
});

void loadInitialPosts();