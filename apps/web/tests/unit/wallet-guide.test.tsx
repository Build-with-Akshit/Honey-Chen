import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import WalletGuideModal from "@/components/wallet/WalletGuideModal";
import * as useWalletModule from "@/hooks/useWallet";
import { LanguageProvider } from "@/context/LanguageContext";

// Helper to mock useWallet return
function mockWalletState(overrides: Partial<ReturnType<typeof useWalletModule.useWallet>>) {
  const defaultWallet: ReturnType<typeof useWalletModule.useWallet> = {
    isConnected: false,
    isConnecting: false,
    address: null,
    shortAddress: null,
    chainId: null,
    isCorrectNetwork: true,
    provider: null,
    signer: null,
    contract: null,
    error: null,
    errorType: null,
    isModalOpen: true,
    hasMetaMask: true,
    isBrave: false,
    connect: vi.fn(),
    disconnect: vi.fn(),
    switchNetwork: vi.fn(),
    cancelConnect: vi.fn(),
    openModal: vi.fn(),
    closeModal: vi.fn(),
    checkExtension: vi.fn().mockReturnValue(true),
    requestPermissions: vi.fn(),
  };

  vi.spyOn(useWalletModule, "useWallet").mockReturnValue({
    ...defaultWallet,
    ...overrides,
  });

  return { ...defaultWallet, ...overrides };
}

function renderModal() {
  return render(
    <LanguageProvider>
      <WalletGuideModal />
    </LanguageProvider>
  );
}

describe("WalletGuideModal", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("does not render when isModalOpen is false", () => {
    mockWalletState({ isModalOpen: false });
    const { container } = renderModal();
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it("renders 3-step installation guide when MetaMask is not installed", () => {
    mockWalletState({
      isModalOpen: true,
      hasMetaMask: false,
      errorType: "NOT_INSTALLED",
    });

    renderModal();

    // Should display installation title and download link
    expect(screen.getByText("MetaMask Extension Not Found")).toBeInTheDocument();
    expect(screen.getByText(/3 Simple Steps to Get Started/i)).toBeInTheDocument();
    expect(screen.getByText("Download MetaMask (Free)")).toBeInTheDocument();
    expect(screen.getByText("I've Installed It / Check Again")).toBeInTheDocument();
  });

  it("renders connecting guidance with browser toolbar instruction, open popup and cancel buttons", () => {
    const cancelConnectMock = vi.fn();
    const requestPermissionsMock = vi.fn();
    mockWalletState({
      isModalOpen: true,
      isConnecting: true,
      cancelConnect: cancelConnectMock,
      requestPermissions: requestPermissionsMock,
    });

    renderModal();

    // Shows connecting title
    expect(screen.getByText("Connecting to MetaMask...")).toBeInTheDocument();
    expect(screen.getByText(/Click the 🦊 MetaMask Icon in Your Toolbar/i)).toBeInTheDocument();

    // Open popup button works
    const openPopupBtn = screen.getByRole("button", { name: /Open Popup Window/i });
    expect(openPopupBtn).toBeInTheDocument();
    fireEvent.click(openPopupBtn);
    expect(requestPermissionsMock).toHaveBeenCalled();

    // Cancel button triggers cancelConnect
    const cancelBtn = screen.getByRole("button", { name: /Cancel/i });
    expect(cancelBtn).toBeInTheDocument();
    fireEvent.click(cancelBtn);
    expect(cancelConnectMock).toHaveBeenCalled();
  });

  it("renders user-friendly message when request is rejected", () => {
    const connectMock = vi.fn();
    mockWalletState({
      isModalOpen: true,
      errorType: "REJECTED",
      error: "Connection rejected by user",
      connect: connectMock,
    });

    renderModal();

    expect(screen.getByText("Connection Cancelled")).toBeInTheDocument();
    const retryBtn = screen.getByRole("button", { name: /Try Again/i });
    expect(retryBtn).toBeInTheDocument();
    fireEvent.click(retryBtn);
    expect(connectMock).toHaveBeenCalled();
  });

  it("renders guidance when request is already pending in MetaMask (-32002)", () => {
    mockWalletState({
      isModalOpen: true,
      errorType: "ALREADY_PENDING",
      error: "Approval request already waiting in MetaMask.",
    });

    renderModal();

    expect(screen.getByText("Approval Request Already Waiting")).toBeInTheDocument();
    expect(screen.getByText(/already waiting in MetaMask/i)).toBeInTheDocument();
  });

  it("renders connected state with address and copy option", () => {
    mockWalletState({
      isModalOpen: true,
      isConnected: true,
      address: "0x1234567890123456789012345678901234567890",
      shortAddress: "0x1234...7890",
      isCorrectNetwork: true,
    });

    renderModal();

    expect(screen.getByText("Connected")).toBeInTheDocument();
    expect(screen.getByText("0x1234567890123456789012345678901234567890")).toBeInTheDocument();
    expect(screen.getByText("Disconnect")).toBeInTheDocument();
  });
});
