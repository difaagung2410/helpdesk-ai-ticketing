flowchart TD
    A[User] --> B[Login Page]
    B --> C{Authenticated?}
    C -->|Yes| D[Dashboard]
    C -->|No| E[Show Login Error]
    D --> F[View Tickets]
    D --> G[Create Ticket]
    G --> H[Ticket API Endpoint]
    H --> I[Database]
    I --> F
    D --> J[AI Chat Component]
    J --> K[AI API Endpoint]
    K --> L[External AI Service]
    L --> M[Process Response]
    M --> J