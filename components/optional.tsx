"use client";

import { Component, type ReactNode } from "react";

/** For decoration such as WebGL: if it fails, the page carries on without it. */
export class Optional extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
