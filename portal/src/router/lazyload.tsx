import { Component, ComponentType, ReactNode, Suspense } from "react"

class RouteErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return <div style={{ padding: 24 }}>Page failed to load. Check the browser console for details.</div>;
        }

        return this.props.children;
    }
}

const fallback = <div style={{ padding: 24 }}>Loading...</div>;

const lazyLoad=(Comp:ComponentType<object>)=>{
    return (
        <RouteErrorBoundary>
            <Suspense fallback={fallback}>
                <Comp></Comp>
            </Suspense>
        </RouteErrorBoundary>
    )
}
export default lazyLoad
