import { Component } from 'react';

class ViewerErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage:
        error?.message || 'Unable to load or render the 3D model.',
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-zinc-950/85 backdrop-blur-sm p-6">
          <div className="max-w-md w-full rounded-2xl border border-red-500/30 bg-zinc-900 p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 h-10 w-10 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path
                  d="M12 9v4m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18.5h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-zinc-100">
              Failed to Render 3D Model
            </h3>
            <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed break-words">
              {this.state.errorMessage}
            </p>
            <p className="mt-2 text-[11px] text-zinc-500">
              If uploading a .gltf file, ensure all buffers and textures are
              embedded or upload a self-contained .glb file instead.
            </p>
            {this.props.onResetToDefault && (
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMessage: '' });
                  this.props.onResetToDefault();
                }}
                className="mt-4 inline-flex items-center rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-3.5 py-2 text-xs font-medium text-zinc-100 transition-colors"
              >
                Load Default Sample Model
              </button>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ViewerErrorBoundary;
