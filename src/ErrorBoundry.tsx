import React, { ErrorInfo } from "react";
import toast from "react-hot-toast";
import { QueryClient } from "@tanstack/react-query";
import { WrappedComponentProps, injectIntl } from "react-intl";

interface Props extends WrappedComponentProps {
  children: React.ReactNode;
  fallback: React.ReactElement;
  client: QueryClient;
}

class ErrorBoundary extends React.Component<Props, { hasError: boolean }> {
  fallbackComponent: React.ReactElement;
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };

    this.copyStack = this.copyStack.bind(this);

    this.fallbackComponent = React.cloneElement(this.props.fallback, {
      onClick: this.copyStack,
    });
  }

  copyStack() {}

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    toast.error(this?.props?.intl.formatMessage({ id: "Issue happened" }), {
      duration: 2000,
    });
    // const errorMessage = error.message;
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return this.fallbackComponent;
    }

    return this.props.children;
  }
}

const InjectedErrorBoundary = injectIntl(ErrorBoundary);

export { InjectedErrorBoundary };
