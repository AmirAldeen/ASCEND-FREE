
// Import core libraries from React to build the user interface.
import React from 'react';
import ReactDOM from 'react-dom/client';
// Import the main application components and the new context provider.
import App from './App';
import AdminApp from './AdminApp';
import { AppProvider } from './contexts/AppContext';

// Function to get the current route from the URL hash. Defaults to '#/'.
const getRoute = () => window.location.hash || '#/';

// A hash-based router to render the correct app based on the URL hash.
const AppRouter = () => {
    // State to track the current route.
    const [route, setRoute] = React.useState(getRoute());

    // Effect to listen for changes in the URL hash and update the component's state.
    React.useEffect(() => {
        const handleHashChange = () => {
            setRoute(getRoute());
        };

        window.addEventListener('hashchange', handleHashChange);
        // Cleanup the event listener when the component unmounts.
        return () => {
            window.removeEventListener('hashchange', handleHashChange);
        };
    }, []);

    // Check if the hash route is for the admin panel.
    if (route.startsWith('#/admin')) {
        return <AdminApp />;
    }

    // Otherwise, render the main user-facing application.
    return <App />;
};


// Find the root element in the HTML file where the app will be rendered.
const rootElement = document.getElementById('root');
// Check if the root element exists, and if not, throw an error.
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Create a React root to connect the app to the DOM element.
const root = ReactDOM.createRoot(rootElement);
// Render the application.
// The AppProvider wraps the router, making global state available everywhere.
// React.StrictMode is a tool for highlighting potential problems in an application.
root.render(
  <React.StrictMode>
    <AppProvider>
      <AppRouter />
    </AppProvider>
  </React.StrictMode>
);