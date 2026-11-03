
"use client";

import { useState, type CSSProperties, type ChangeEvent } from "react";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  Eye,
  Monitor,
  Tablet,
  Smartphone,
  Plus,
  Trash2,
  Save,
  Type,
  Image as ImageIcon,
  Layout,
  Check,
  Upload,
  X,
  GripVertical,
  MousePointer2,
  Layers,
  Settings2,
  Palette,
  ChevronDown,
  ChevronRight,
  Copy,
  PanelLeftClose,
  PanelLeft,
  Undo2,
  Redo2,
  Maximize2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Move,
  Box,
  FileImage,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { saveWebsitePage } from "./actions";

type ElementType = "text" | "image" | "button" | "container";
type Device = "desktop" | "tablet" | "mobile";
type Alignment = "left" | "center" | "right";
type Target = "section" | "title" | "subtitle" | "button" | "element";
type RightTab = "style" | "content";
type LeftTab = "add" | "navigator" | "assets";

type ElementDesign = {
  width?: string;
  height?: string;
  alignment?: Alignment;
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
  padding?: number;
  fontSize?: number;
  fontWeight?: number;
  fontFamily?: string;
  lineHeight?: number;
  color?: string;
  backgroundColor?: string;
  borderRadius?: number;
  objectFit?: "cover" | "contain" | "fill";
};

type ResponsiveDesign = {
  desktop?: ElementDesign;
  tablet?: ElementDesign;
  mobile?: ElementDesign;
};

type BuilderElement = {
  id: string;
  type: ElementType;
  text: string;
  imageUrl?: string;
  design?: ResponsiveDesign;
};

type Section = {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  buttonText: string;
  imageUrl?: string;
  elements?: BuilderElement[];
  design?: ResponsiveDesign;
  titleDesign?: ResponsiveDesign;
  subtitleDesign?: ResponsiveDesign;
  buttonDesign?: ResponsiveDesign;
};

const sectionTemplates: Section[] = [
  {
    id: "hero",
    type: "hero",
    title: "Build Your Business With Confidence",
    subtitle: "We help you grow with simple and effective solutions.",
    buttonText: "Get Started",
  },
  {
    id: "about",
    type: "about",
    title: "About Us",
    subtitle: "We are passionate about helping businesses grow and succeed.",
    buttonText: "Learn More",
  },
  {
    id: "services",
    type: "services",
    title: "Our Services",
    subtitle: "Explore the solutions we offer for your business.",
    buttonText: "Explore Services",
  },
  {
    id: "testimonials",
    type: "testimonials",
    title: "What Our Customers Say",
    subtitle: "Real experiences from people who trust our business.",
    buttonText: "View More",
  },
  {
    id: "pricing",
    type: "pricing",
    title: "Our Plans",
    subtitle: "Choose a plan that works for your needs.",
    buttonText: "Choose Plan",
  },
  {
    id: "contact",
    type: "contact",
    title: "Let's Talk",
    subtitle: "Get in touch with our team. We are happy to help.",
    buttonText: "Contact Us",
  },
  {
    id: "footer",
    type: "footer",
    title: "Your Business Name",
    subtitle: "Building relationships. Creating opportunities.",
    buttonText: "Connect With Us",
  },
];

const sectionColors: Record<string, string> = {
  hero: "bg-slate-900 text-white",
  about: "bg-white text-slate-900",
  services: "bg-slate-50 text-slate-900",
  testimonials: "bg-indigo-50 text-slate-900",
  pricing: "bg-white text-slate-900",
  contact: "bg-slate-900 text-white",
  footer: "bg-slate-950 text-white",
};

const elementOptions: {
  type: ElementType;
  label: string;
  icon: typeof Type;
}[] = [
  { type: "text", label: "Text", icon: Type },
  { type: "image", label: "Image", icon: ImageIcon },
  { type: "button", label: "Button", icon: MousePointer2 },
  { type: "container", label: "Container", icon: Layout },
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const defaultDesign: ElementDesign = {
  width: "100%",
  height: "auto",
  alignment: "center",
  marginTop: 16,
  marginBottom: 16,
  marginLeft: 0,
  marginRight: 0,
  padding: 12,
  fontSize: 16,
  fontWeight: 400,
  fontFamily: "Arial",
  lineHeight: 1.5,
  color: "#0f172a",
  backgroundColor: "transparent",
  borderRadius: 8,
  objectFit: "cover",
};

const defaultSectionDesign: ElementDesign = {
  width: "100%",
  height: "auto",
  alignment: "center",
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
  padding: 60,
  fontSize: 16,
  fontWeight: 400,
  fontFamily: "Arial",
  lineHeight: 1.5,
  color: "#0f172a",
  backgroundColor: "transparent",
  borderRadius: 0,
  objectFit: "cover",
};

function getResponsiveDesign(
  design: ResponsiveDesign | undefined,
  device: Device,
  defaults: ElementDesign = defaultDesign
): ElementDesign {
  return {
    ...defaults,
    ...(design?.desktop ?? {}),
    ...(device === "desktop" ? {} : design?.[device] ?? {}),
  };
}

function getElementDesign(
  element: BuilderElement,
  device: Device
): ElementDesign {
  return getResponsiveDesign(element.design, device, defaultDesign);
}

function getTargetDesign(
  section: Section,
  target: Target,
  device: Device
): ElementDesign {
  if (target === "section") {
    return getResponsiveDesign(
      section.design,
      device,
      defaultSectionDesign
    );
  }

  if (target === "title") {
    return getResponsiveDesign(
      section.titleDesign,
      device,
      {
        ...defaultDesign,
        fontSize: 42,
        fontWeight: 700,
        color: "#0f172a",
        lineHeight: 1.2,
        marginTop: 0,
        marginBottom: 16,
        padding: 0,
      }
    );
  }

  if (target === "subtitle") {
    return getResponsiveDesign(
      section.subtitleDesign,
      device,
      {
        ...defaultDesign,
        fontSize: 18,
        fontWeight: 400,
        color: "#475569",
        lineHeight: 1.6,
        marginTop: 0,
        marginBottom: 20,
        padding: 0,
      }
    );
  }

  if (target === "button") {
    return getResponsiveDesign(
      section.buttonDesign,
      device,
      {
        ...defaultDesign,
        width: "auto",
        height: "auto",
        fontSize: 15,
        fontWeight: 600,
        color: "#ffffff",
        backgroundColor: "#4f46e5",
        borderRadius: 8,
        padding: 14,
        marginTop: 20,
        marginBottom: 0,
      }
    );
  }

  return defaultDesign;
}

function responsiveStyle(
  design: ElementDesign,
  includeBackground = true
): CSSProperties {
  return {
    width: design.width || "100%",
    height:
      design.height && design.height !== "auto"
        ? design.height
        : undefined,
    textAlign: design.alignment || "center",
    marginTop: design.marginTop ?? 0,
    marginBottom: design.marginBottom ?? 0,
    marginLeft: design.marginLeft ?? 0,
    marginRight: design.marginRight ?? 0,
    padding: design.padding ?? 0,
    color: design.color,
    backgroundColor: includeBackground
      ? design.backgroundColor === "transparent"
        ? undefined
        : design.backgroundColor
      : undefined,
    fontSize: design.fontSize,
    fontWeight: design.fontWeight,
    fontFamily: design.fontFamily,
    lineHeight: design.lineHeight,
    borderRadius: design.borderRadius,
    boxSizing: "border-box",
  };
}

function makeId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

export default function BuilderEditor({
  websiteId,
  websiteName,
  initialContent,
}: {
  websiteId: string;
  websiteName: string;
  initialContent: Record<string, unknown> | null;
}) {
  const initialSections = Array.isArray(initialContent?.sections)
    ? (initialContent.sections as Section[])
    : [];

  const [sections, setSections] = useState<Section[]>(initialSections);

  const [selectedId, setSelectedId] = useState<string | null>(
    initialSections[0]?.id ?? null
  );

  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null
  );

  const [selectedTarget, setSelectedTarget] = useState<Target>("section");
  const [device, setDevice] = useState<Device>("desktop");
  const [leftTab, setLeftTab] = useState<LeftTab>("navigator");
  const [rightTab, setRightTab] = useState<RightTab>("style");

  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null);
  const [dragOverSectionId, setDragOverSectionId] = useState<string | null>(null);
  const [draggedElementType, setDraggedElementType] =
    useState<ElementType | null>(null);

  const selectedSection = sections.find(
    (section) => section.id === selectedId
  );

  const selectedElement = selectedSection?.elements?.find(
    (element) => element.id === selectedElementId
  );

  const currentDesign = selectedElement
    ? getElementDesign(selectedElement, device)
    : selectedSection
      ? getTargetDesign(selectedSection, selectedTarget, device)
      : null;

  function clearSelection() {
    setSelectedElementId(null);
    setSelectedTarget("section");
  }

  function selectSection(id: string) {
    setSelectedId(id);
    clearSelection();
  }

  function updateSection(
    id: string,
    field: "title" | "subtitle" | "buttonText" | "imageUrl",
    value: string
  ) {
    setSections((current) =>
      current.map((section) =>
        section.id === id ? { ...section, [field]: value } : section
      )
    );
    setMessage("");
  }

  function updateSectionDesign(
    sectionId: string,
    target: Target,
    field: keyof ElementDesign,
    value: string | number
  ) {
    const designKey =
      target === "section"
        ? "design"
        : target === "title"
          ? "titleDesign"
          : target === "subtitle"
            ? "subtitleDesign"
            : "buttonDesign";

    setSections((current) =>
      current.map((section) => {
        if (section.id !== sectionId) return section;

        const responsive = section[designKey] ?? {};
        const currentDevice = responsive[device] ?? {};

        return {
          ...section,
          [designKey]: {
            ...responsive,
            [device]: {
              ...currentDevice,
              [field]: value,
            },
          },
        };
      })
    );

    setMessage("");
  }

  function addSection(template: Section) {
    const newSection: Section = {
      ...template,
      id: makeId(template.type),
      elements: [],
    };

    setSections((current) => [...current, newSection]);
    setSelectedId(newSection.id);
    setSelectedElementId(null);
    setSelectedTarget("section");
    setRightTab("style");
    setMessage("Section added. Save Draft to save your changes.");
  }

  function duplicateSection(id: string) {
    const original = sections.find((section) => section.id === id);
    if (!original) return;

    const copy: Section = {
      ...original,
      id: makeId(original.type),
      elements: (original.elements ?? []).map((element) => ({
        ...element,
        id: makeId("element"),
        design: element.design
          ? JSON.parse(JSON.stringify(element.design))
          : undefined,
      })),
      design: original.design
        ? JSON.parse(JSON.stringify(original.design))
        : undefined,
      titleDesign: original.titleDesign
        ? JSON.parse(JSON.stringify(original.titleDesign))
        : undefined,
      subtitleDesign: original.subtitleDesign
        ? JSON.parse(JSON.stringify(original.subtitleDesign))
        : undefined,
      buttonDesign: original.buttonDesign
        ? JSON.parse(JSON.stringify(original.buttonDesign))
        : undefined,
    };

    const index = sections.findIndex((section) => section.id === id);
    const updated = [...sections];
    updated.splice(index + 1, 0, copy);

    setSections(updated);
    setSelectedId(copy.id);
    clearSelection();
    setMessage("Section duplicated.");
  }

  function deleteSection(id: string) {
    const updated = sections.filter((section) => section.id !== id);
    setSections(updated);
    setSelectedId(updated[0]?.id ?? null);
    clearSelection();
    setMessage("Section deleted. Save Draft to save.");
  }

  function moveSection(index: number, direction: number) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;

    const updated = [...sections];
    [updated[index], updated[target]] = [updated[target], updated[index]];

    setSections(updated);
    setMessage("");
  }

  function handleSectionDrop(targetId: string) {
    if (!draggedSectionId || draggedSectionId === targetId) return;

    const updated = [...sections];
    const from = updated.findIndex(
      (section) => section.id === draggedSectionId
    );
    const to = updated.findIndex(
      (section) => section.id === targetId
    );

    if (from < 0 || to < 0) return;

    const [moved] = updated.splice(from, 1);
    updated.splice(to, 0, moved);

    setSections(updated);
    setDraggedSectionId(null);
    setDragOverSectionId(null);
    setMessage("Section order changed. Click Save Draft to save.");
  }

  function addElement(sectionId: string, type: ElementType) {
    const labels: Record<ElementType, string> = {
      text: "Your new text",
      image: "Upload your image",
      button: "Click Here",
      container: "Your container content",
    };

    const newElement: BuilderElement = {
      id: makeId("element"),
      type,
      text: labels[type],
      imageUrl: "",
      design: {
        desktop: { ...defaultDesign },
        tablet: { ...defaultDesign },
        mobile: { ...defaultDesign },
      },
    };

    setSections((current) =>
      current.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              elements: [...(section.elements ?? []), newElement],
            }
          : section
      )
    );

    setSelectedId(sectionId);
    setSelectedElementId(newElement.id);
    setSelectedTarget("element");
    setRightTab("style");
    setMessage("Element added.");
  }

  function updateElement(
    sectionId: string,
    elementId: string,
    text: string
  ) {
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              elements: (section.elements ?? []).map((element) =>
                element.id === elementId ? { ...element, text } : element
              ),
            }
          : section
      )
    );
    setMessage("");
  }

  function updateElementDesign(
    sectionId: string,
    elementId: string,
    field: keyof ElementDesign,
    value: string | number
  ) {
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              elements: (section.elements ?? []).map((element) => {
                if (element.id !== elementId) return element;

                const responsive = element.design ?? {};
                const currentDevice = responsive[device] ?? {};

                return {
                  ...element,
                  design: {
                    ...responsive,
                    [device]: {
                      ...defaultDesign,
                      ...(responsive.desktop ?? {}),
                      ...currentDevice,
                      [field]: value,
                    },
                  },
                };
              }),
            }
          : section
      )
    );

    setMessage("");
  }

  function deleteElement(sectionId: string, elementId: string) {
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              elements: (section.elements ?? []).filter(
                (element) => element.id !== elementId
              ),
            }
          : section
      )
    );

    setSelectedElementId(null);
    setMessage("Element removed. Save Draft to save.");
  }

  async function uploadImage(
    file: File,
    sectionId: string,
    elementId?: string
  ) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage("Please upload a JPG, PNG, WEBP or GIF image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMessage("Image size must be 5 MB or less.");
      return;
    }

    setUploading(true);
    setMessage("");
    setErrorMessage("");

    try {
      const supabase = createClient();

      const safeFileName = file.name
        .replace(/[^a-zA-Z0-9.-]/g, "-")
        .toLowerCase();

      const filePath = `${websiteId}/${sectionId}/${crypto.randomUUID()}-${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from("website-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) throw new Error(uploadError.message);

      const { data } = supabase.storage
        .from("website-images")
        .getPublicUrl(filePath);

      const publicUrl = data.publicUrl;

      setSections((current) =>
        current.map((section) => {
          if (section.id !== sectionId) return section;

          if (!elementId) {
            return { ...section, imageUrl: publicUrl };
          }

          return {
            ...section,
            elements: (section.elements ?? []).map((element) =>
              element.id === elementId
                ? { ...element, imageUrl: publicUrl }
                : element
            ),
          };
        })
      );

      setMessage("Image uploaded. Click Save Draft to save it.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to upload image."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSectionImageUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file || !selectedSection) return;

    await uploadImage(file, selectedSection.id);
    event.target.value = "";
  }

  async function handleElementImageUpload(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file || !selectedSection || !selectedElement) return;

    await uploadImage(file, selectedSection.id, selectedElement.id);
    event.target.value = "";
  }

  function removeSectionImage() {
    if (!selectedSection) return;

    updateSection(selectedSection.id, "imageUrl", "");
    setMessage("Section image removed. Save Draft to save.");
  }

  function removeElementImage() {
    if (!selectedSection || !selectedElement) return;

    setSections((current) =>
      current.map((section) =>
        section.id === selectedSection.id
          ? {
              ...section,
              elements: (section.elements ?? []).map((element) =>
                element.id === selectedElement.id
                  ? { ...element, imageUrl: "" }
                  : element
              ),
            }
          : section
      )
    );

    setMessage("Element image removed. Save Draft to save.");
  }

  async function handleSave() {
    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      const result = await saveWebsitePage(websiteId, { sections });

      if (result.success) {
        setMessage(result.message);
      } else {
        setErrorMessage(result.message);
      }
    } catch {
      setErrorMessage("Unable to save your website. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function updateCurrentDesign(
    field: keyof ElementDesign,
    value: string | number
  ) {
    if (!selectedSection) return;

    if (selectedElement) {
      updateElementDesign(
        selectedSection.id,
        selectedElement.id,
        field,
        value
      );
    } else {
      updateSectionDesign(
        selectedSection.id,
        selectedTarget,
        field,
        value
      );
    }
  }

  function renderElement(element: BuilderElement, sectionId: string) {
    const design = getElementDesign(element, device);
    const isSelected = selectedElementId === element.id;

    const style: CSSProperties = {
      ...responsiveStyle(design),
      position: "relative",
      maxWidth: "100%",
      cursor: "pointer",
    };

    return (
      <div
        key={element.id}
        onClick={(event) => {
          event.stopPropagation();
          setSelectedId(sectionId);
          setSelectedElementId(element.id);
          setSelectedTarget("element");
          setRightTab("style");
        }}
        className={`group relative mx-auto border-2 border-dashed ${
          isSelected
            ? "border-blue-500"
            : "border-transparent hover:border-blue-300"
        }`}
        style={style}
      >
        {isSelected && (
          <span className="absolute -top-6 left-0 z-20 rounded-t bg-blue-600 px-2 py-1 text-[10px] font-semibold uppercase text-white">
            {element.type}
          </span>
        )}

        {element.type === "text" && <p>{element.text}</p>}

        {element.type === "button" && (
          <span
            className="inline-block px-5 py-2 font-semibold"
            style={{
              backgroundColor:
                design.backgroundColor === "transparent"
                  ? "#4f46e5"
                  : design.backgroundColor,
              color: design.color || "#ffffff",
              borderRadius: design.borderRadius ?? 8,
              fontFamily: design.fontFamily,
              fontSize: design.fontSize,
              fontWeight: design.fontWeight,
            }}
          >
            {element.text}
          </span>
        )}

        {element.type === "image" &&
          (element.imageUrl ? (
            <img
              src={element.imageUrl}
              alt={element.text}
              className="max-w-full"
              style={{
                width: "100%",
                height:
                  design.height && design.height !== "auto"
                    ? design.height
                    : "auto",
                objectFit: design.objectFit || "cover",
                borderRadius: design.borderRadius ?? 8,
              }}
            />
          ) : (
            <div className="rounded-lg bg-slate-200/70 p-8 text-sm text-slate-600">
              <ImageIcon className="mx-auto mb-2" />
              {element.text}
              <p className="mt-1 text-xs">
                Upload an image from Element Settings
              </p>
            </div>
          ))}

        {element.type === "container" && (
          <div
            className="min-h-20 border border-dashed border-current/40 p-6"
            style={{ borderRadius: design.borderRadius ?? 8 }}
          >
            <Layout className="mx-auto mb-2" size={20} />
            {element.text}
          </div>
        )}
      </div>
    );
  }

  function renderColorControl(
    label: string,
    field: "color" | "backgroundColor",
    fallback: string
  ) {
    const value = currentDesign?.[field] || fallback;

    return (
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-600">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400">{value}</span>
          <input
            type="color"
            value={value === "transparent" ? "#ffffff" : value}
            onChange={(event) =>
              updateCurrentDesign(field, event.target.value)
            }
            className="h-8 w-10 cursor-pointer rounded border border-slate-200 bg-white p-1"
          />
        </div>
      </div>
    );
  }

  function renderNumberControl(
    label: string,
    field: keyof ElementDesign,
    min = 0,
    max = 150
  ) {
    const value = Number(currentDesign?.[field] ?? 0);

    return (
      <label className="block">
        <div className="mb-1 flex justify-between text-xs">
          <span className="font-medium text-slate-600">{label}</span>
          <span className="text-slate-400">{value}px</span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={Math.max(min, Math.min(max, value))}
          onChange={(event) =>
            updateCurrentDesign(field, Number(event.target.value))
          }
          className="w-full accent-blue-600"
        />
      </label>
    );
  }

  function renderSpacingControls() {
    return (
      <div className="space-y-4">
        <div>
          <p className="mb-3 text-xs font-semibold text-slate-700">
            Margin
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["Top", "marginTop"],
                ["Bottom", "marginBottom"],
                ["Left", "marginLeft"],
                ["Right", "marginRight"],
              ] as const
            ).map(([label, field]) => (
              <label key={field} className="text-[11px] text-slate-500">
                {label}
                <input
                  type="number"
                  value={currentDesign?.[field] ?? 0}
                  onChange={(event) =>
                    updateCurrentDesign(field, Number(event.target.value))
                  }
                  className="mt-1 w-full rounded-md border border-slate-200 px-2 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
                />
              </label>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold text-slate-700">
            Padding
          </p>
          {renderNumberControl("All sides", "padding", 0, 150)}
        </div>
      </div>
    );
  }

  function renderStylePanel() {
    if (!selectedSection || !currentDesign) {
      return (
        <div className="py-16 text-center text-sm text-slate-400">
          Select an item on the canvas to edit its style.
        </div>
      );
    }

    const isSection = !selectedElement && selectedTarget === "section";
    const isText =
      !selectedElement &&
      (selectedTarget === "title" || selectedTarget === "subtitle");

    const isButton =
      !selectedElement && selectedTarget === "button";

    const isElement = Boolean(selectedElement);

    return (
      <div className="space-y-3">
        <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">
          Editing:{" "}
          <strong>
            {selectedElement
              ? selectedElement.type
              : selectedTarget === "title"
                ? "Heading"
                : selectedTarget === "subtitle"
                  ? "Description"
                  : selectedTarget === "button"
                    ? "Button"
                    : "Section"}
          </strong>
          <span className="ml-1 capitalize">· {device}</span>
        </div>

        {isSection && (
          <>
            <details open className="group rounded-lg border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between p-3 text-xs font-semibold">
                Layout
                <ChevronDown size={15} />
              </summary>
              <div className="space-y-4 border-t p-3">
                <label className="block text-xs text-slate-600">
                  Width
                  <select
                    value={currentDesign.width ?? "100%"}
                    onChange={(event) =>
                      updateCurrentDesign("width", event.target.value)
                    }
                    className="mt-1 w-full rounded-md border p-2 text-sm"
                  >
                    <option value="100%">Full width</option>
                    <option value="90%">90%</option>
                    <option value="80%">80%</option>
                    <option value="75%">75%</option>
                    <option value="70%">70%</option>
                    <option value="60%">60%</option>
                    <option value="50%">50%</option>
                  </select>
                </label>

                <label className="block text-xs text-slate-600">
                  Height
                  <select
                    value={currentDesign.height ?? "auto"}
                    onChange={(event) =>
                      updateCurrentDesign("height", event.target.value)
                    }
                    className="mt-1 w-full rounded-md border p-2 text-sm"
                  >
                    <option value="auto">Auto</option>
                    <option value="300px">300 px</option>
                    <option value="400px">400 px</option>
                    <option value="500px">500 px</option>
                    <option value="600px">600 px</option>
                    <option value="700px">700 px</option>
                    <option value="800px">800 px</option>
                  </select>
                </label>

                <label className="block text-xs text-slate-600">
                  Content alignment
                  <div className="mt-2 grid grid-cols-3 gap-1">
                    {(
                      [
                        ["left", AlignLeft],
                        ["center", AlignCenter],
                        ["right", AlignRight],
                      ] as const
                    ).map(([value, Icon]) => (
                      <button
                        key={value}
                        onClick={() =>
                          updateCurrentDesign("alignment", value)
                        }
                        className={`flex justify-center rounded-md border p-2 ${
                          currentDesign.alignment === value
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-slate-200"
                        }`}
                      >
                        <Icon size={16} />
                      </button>
                    ))}
                  </div>
                </label>
              </div>
            </details>

            <details open className="rounded-lg border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between p-3 text-xs font-semibold">
                Background
                <ChevronDown size={15} />
              </summary>
              <div className="space-y-4 border-t p-3">
                {renderColorControl(
                  "Background colour",
                  "backgroundColor",
                  "#ffffff"
                )}

                <button
                  onClick={() =>
                    updateCurrentDesign("backgroundColor", "transparent")
                  }
                  className="w-full rounded-md border px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                >
                  Clear background colour
                </button>
              </div>
            </details>

            <details open className="rounded-lg border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between p-3 text-xs font-semibold">
                Spacing
                <ChevronDown size={15} />
              </summary>
              <div className="border-t p-3">
                {renderSpacingControls()}
              </div>
            </details>

            <details className="rounded-lg border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between p-3 text-xs font-semibold">
                Section image
                <ChevronDown size={15} />
              </summary>
              <div className="space-y-3 border-t p-3">
                {selectedSection.imageUrl && (
                  <div className="relative">
                    <img
                      src={selectedSection.imageUrl}
                      alt="Section"
                      className="h-32 w-full rounded-md object-cover"
                    />
                    <button
                      onClick={removeSectionImage}
                      className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-600 shadow"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed p-4 text-center hover:border-blue-500">
                  <Upload size={20} className="text-blue-600" />
                  <span className="text-xs font-medium">
                    {uploading ? "Uploading..." : "Upload / Replace image"}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    JPG, PNG, WEBP or GIF · Max 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    disabled={uploading}
                    onChange={handleSectionImageUpload}
                  />
                </label>
              </div>
            </details>
          </>
        )}

        {(isText || isButton || isElement) && (
          <>
            <details open className="rounded-lg border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between p-3 text-xs font-semibold">
                Typography
                <ChevronDown size={15} />
              </summary>
              <div className="space-y-4 border-t p-3">
                <label className="block text-xs text-slate-600">
                  Font family
                  <select
                    value={currentDesign.fontFamily ?? "Arial"}
                    onChange={(event) =>
                      updateCurrentDesign("fontFamily", event.target.value)
                    }
                    className="mt-1 w-full rounded-md border p-2 text-sm"
                  >
                    <option value="Arial">Arial</option>
                    <option value="Poppins">Poppins</option>
                    <option value="Inter">Inter</option>
                    <option value="Roboto">Roboto</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Verdana">Verdana</option>
                  </select>
                </label>

                <label className="block text-xs text-slate-600">
                  Font size: {currentDesign.fontSize ?? 16}px
                  <input
                    type="range"
                    min="10"
                    max={isText && selectedTarget === "title" ? 100 : 72}
                    value={currentDesign.fontSize ?? 16}
                    onChange={(event) =>
                      updateCurrentDesign(
                        "fontSize",
                        Number(event.target.value)
                      )
                    }
                    className="mt-2 w-full accent-blue-600"
                  />
                </label>

                <label className="block text-xs text-slate-600">
                  Font weight
                  <select
                    value={currentDesign.fontWeight ?? 400}
                    onChange={(event) =>
                      updateCurrentDesign(
                        "fontWeight",
                        Number(event.target.value)
                      )
                    }
                    className="mt-1 w-full rounded-md border p-2 text-sm"
                  >
                    <option value="300">Light</option>
                    <option value="400">Regular</option>
                    <option value="500">Medium</option>
                    <option value="600">Semi Bold</option>
                    <option value="700">Bold</option>
                    <option value="800">Extra Bold</option>
                  </select>
                </label>

                <label className="block text-xs text-slate-600">
                  Line height: {currentDesign.lineHeight ?? 1.5}
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.1"
                    value={currentDesign.lineHeight ?? 1.5}
                    onChange={(event) =>
                      updateCurrentDesign(
                        "lineHeight",
                        Number(event.target.value)
                      )
                    }
                    className="mt-2 w-full accent-blue-600"
                  />
                </label>

                {renderColorControl(
                  "Text colour",
                  "color",
                  "#0f172a"
                )}

                {selectedTarget !== "button" && (
                  <label className="block text-xs text-slate-600">
                    Text alignment
                    <div className="mt-2 grid grid-cols-3 gap-1">
                      {(
                        [
                          ["left", AlignLeft],
                          ["center", AlignCenter],
                          ["right", AlignRight],
                        ] as const
                      ).map(([value, Icon]) => (
                        <button
                          key={value}
                          onClick={() =>
                            updateCurrentDesign("alignment", value)
                          }
                          className={`flex justify-center rounded-md border p-2 ${
                            currentDesign.alignment === value
                              ? "border-blue-500 bg-blue-50 text-blue-700"
                              : "border-slate-200"
                          }`}
                        >
                          <Icon size={16} />
                        </button>
                      ))}
                    </div>
                  </label>
                )}
              </div>
            </details>

            {(isButton || (isElement && selectedElement?.type === "button")) && (
              <details open className="rounded-lg border border-slate-200">
                <summary className="flex cursor-pointer list-none items-center justify-between p-3 text-xs font-semibold">
                  Button style
                  <ChevronDown size={15} />
                </summary>
                <div className="space-y-4 border-t p-3">
                  {renderColorControl(
                    "Button background",
                    "backgroundColor",
                    "#4f46e5"
                  )}

                  {renderColorControl(
                    "Button text colour",
                    "color",
                    "#ffffff"
                  )}

                  {renderNumberControl(
                    "Border radius",
                    "borderRadius",
                    0,
                    60
                  )}

                  {renderNumberControl(
                    "Button padding",
                    "padding",
                    0,
                    50
                  )}
                </div>
              </details>
            )}

            <details open className="rounded-lg border border-slate-200">
              <summary className="flex cursor-pointer list-none items-center justify-between p-3 text-xs font-semibold">
                Spacing & Size
                <ChevronDown size={15} />
              </summary>
              <div className="space-y-4 border-t p-3">
                <label className="block text-xs text-slate-600">
                  Width
                  <input
                    value={currentDesign.width ?? "100%"}
                    onChange={(event) =>
                      updateCurrentDesign("width", event.target.value)
                    }
                    className="mt-1 w-full rounded-md border p-2 text-sm"
                    placeholder="100%, 300px..."
                  />
                </label>

                <label className="block text-xs text-slate-600">
                  Height
                  <input
                    value={currentDesign.height ?? "auto"}
                    onChange={(event) =>
                      updateCurrentDesign("height", event.target.value)
                    }
                    className="mt-1 w-full rounded-md border p-2 text-sm"
                    placeholder="auto, 200px..."
                  />
                </label>

                {renderSpacingControls()}
              </div>
            </details>

            {isElement && selectedElement?.type === "image" && (
              <details open className="rounded-lg border border-slate-200">
                <summary className="flex cursor-pointer list-none items-center justify-between p-3 text-xs font-semibold">
                  Image settings
                  <ChevronDown size={15} />
                </summary>
                <div className="space-y-3 border-t p-3">
                  {selectedElement.imageUrl && (
                    <div className="relative">
                      <img
                        src={selectedElement.imageUrl}
                        alt="Element image"
                        className="h-32 w-full rounded-md object-cover"
                      />
                      <button
                        onClick={removeElementImage}
                        className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-600 shadow"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}

                  <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed p-4 text-center hover:border-blue-500">
                    <Upload size={20} className="text-blue-600" />
                    <span className="text-xs font-medium">
                      Upload / Replace image
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      disabled={uploading}
                      onChange={handleElementImageUpload}
                    />
                  </label>

                  <label className="block text-xs text-slate-600">
                    Image fit
                    <select
                      value={currentDesign.objectFit ?? "cover"}
                      onChange={(event) =>
                        updateCurrentDesign("objectFit", event.target.value)
                      }
                      className="mt-1 w-full rounded-md border p-2 text-sm"
                    >
                      <option value="cover">Cover</option>
                      <option value="contain">Contain</option>
                      <option value="fill">Fill</option>
                    </select>
                  </label>
                </div>
              </details>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f1f3f6] text-slate-900">

      {/* TOP TOOLBAR */}
      <header className="z-30 flex min-h-[58px] flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <Link
            href={`/website-studio/${websiteId}`}
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
            title="Back to website"
          >
            <ArrowLeft size={18} />
          </Link>

          <div className="h-7 w-px bg-slate-200" />

          <div>
            <h1 className="text-sm font-bold text-slate-800">
              {websiteName}
            </h1>
            <p className="text-[10px] text-slate-400">
              Website Designer
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          {(
            [
              ["desktop", Monitor],
              ["tablet", Tablet],
              ["mobile", Smartphone],
            ] as const
          ).map(([name, Icon]) => (
            <button
              key={name}
              onClick={() => setDevice(name)}
              title={`${name} preview`}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs capitalize transition ${
                device === name
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon size={15} />
              <span className="hidden sm:inline">{name}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] text-slate-400 md:inline">
            {sections.length} sections
          </span>

          <button
            onClick={handleSave}
            disabled={saving || uploading}
            className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={15} />
            {saving ? "Saving..." : "Save Draft"}
          </button>
        </div>
      </header>

      {/* STATUS MESSAGES */}
      {message && (
        <div className="flex items-center gap-2 border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-700">
          <Check size={14} />
          {message}
          <button
            onClick={() => setMessage("")}
            className="ml-auto"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
          {errorMessage}
          <button
            onClick={() => setErrorMessage("")}
            className="ml-auto"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* EDITOR WORKSPACE */}
      <div className="flex min-h-0 flex-1 overflow-hidden">

        {/* LEFT PANEL */}
        {leftPanelOpen && (
          <aside className="flex w-[250px] shrink-0 flex-col border-r border-slate-200 bg-white">
            <div className="grid grid-cols-3 border-b border-slate-200">
              {(
                [
                  ["add", Plus, "Add"],
                  ["navigator", Layers, "Navigator"],
                  ["assets", FileImage, "Assets"],
                ] as const
              ).map(([tab, Icon, label]) => (
                <button
                  key={tab}
                  onClick={() => setLeftTab(tab)}
                  className={`flex flex-col items-center gap-1 border-b-2 py-3 text-[10px] font-semibold ${
                    leftTab === tab
                      ? "border-blue-600 text-blue-700"
                      : "border-transparent text-slate-400 hover:text-slate-700"
                  }`}
                >
                  <Icon size={17} />
                  {label}
                </button>
              ))}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3">

              {/* ADD PANEL */}
              {leftTab === "add" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Sections
                    </h3>

                    <div className="grid grid-cols-2 gap-2">
                      {sectionTemplates.map((template) => (
                        <button
                          key={template.type}
                          onClick={() => addSection(template)}
                          className="flex min-h-[75px] flex-col items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white p-2 text-xs transition hover:border-blue-400 hover:bg-blue-50"
                        >
                          <Plus size={17} className="text-blue-600" />
                          <span className="capitalize">
                            {template.type}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                      Elements
                    </h3>

                    <div className="grid grid-cols-2 gap-2">
                      {elementOptions.map(({ type, label, icon: Icon }) => (
                        <button
                          key={type}
                          draggable
                          onDragStart={(event) => {
                            setDraggedElementType(type);
                            event.dataTransfer.setData(
                              "application/builder-element",
                              type
                            );
                            event.dataTransfer.effectAllowed = "copy";
                          }}
                          onDragEnd={() => setDraggedElementType(null)}
                          onClick={() => {
                            if (selectedSection) {
                              addElement(selectedSection.id, type);
                            } else {
                              setMessage("Select a section before adding an element.");
                            }
                          }}
                          className="flex cursor-grab flex-col items-center gap-2 rounded-lg border border-slate-200 p-3 text-xs hover:border-blue-400 hover:bg-blue-50"
                        >
                          <Icon size={20} className="text-slate-600" />
                          {label}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2 text-[10px] text-slate-400">
                      Click to add to selected section, or drag onto the canvas.
                    </p>
                  </div>
                </div>
              )}

              {/* NAVIGATOR PANEL */}
              {leftTab === "navigator" && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Page Structure
                    </h3>
                    <span className="rounded bg-slate-100 px-2 py-1 text-[10px] text-slate-500">
                      {sections.length}
                    </span>
                  </div>

                  {sections.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-400">
                      No sections yet. Add your first section.
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {sections.map((section, index) => (
                        <div
                          key={section.id}
                          draggable
                          onDragStart={(event) => {
                            setDraggedSectionId(section.id);
                            event.dataTransfer.setData(
                              "application/builder-section",
                              section.id
                            );
                            event.dataTransfer.effectAllowed = "move";
                          }}
                          onDragOver={(event) => {
                            event.preventDefault();
                            setDragOverSectionId(section.id);
                          }}
                          onDrop={(event) => {
                            event.preventDefault();
                            handleSectionDrop(section.id);
                          }}
                          onDragEnd={() => {
                            setDraggedSectionId(null);
                            setDragOverSectionId(null);
                          }}
                          className={`rounded-md border ${
                            selectedId === section.id && !selectedElementId
                              ? "border-blue-300 bg-blue-50"
                              : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                          } ${
                            dragOverSectionId === section.id
                              ? "border-2 border-dashed border-blue-500"
                              : ""
                          }`}
                        >
                          <div className="flex items-center gap-1 p-2">
                            <GripVertical
                              size={14}
                              className="shrink-0 cursor-grab text-slate-400"
                            />

                            <button
                              onClick={() => selectSection(section.id)}
                              className="flex-1 text-left text-xs font-medium capitalize"
                            >
                              {section.type}
                            </button>

                            <button
                              onClick={() => moveSection(index, -1)}
                              disabled={index === 0}
                              className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-20"
                              title="Move up"
                            >
                              <ArrowUp size={12} />
                            </button>

                            <button
                              onClick={() => moveSection(index, 1)}
                              disabled={index === sections.length - 1}
                              className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-20"
                              title="Move down"
                            >
                              <ArrowDown size={12} />
                            </button>

                            <button
                              onClick={() => duplicateSection(section.id)}
                              className="p-1 text-slate-400 hover:text-blue-600"
                              title="Duplicate"
                            >
                              <Copy size={12} />
                            </button>

                            <button
                              onClick={() => deleteSection(section.id)}
                              className="p-1 text-slate-400 hover:text-red-600"
                              title="Delete"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          {section.elements && section.elements.length > 0 && (
                            <div className="space-y-1 border-t border-slate-100 px-3 py-2">
                              {section.elements.map((element) => (
                                <button
                                  key={element.id}
                                  onClick={() => {
                                    setSelectedId(section.id);
                                    setSelectedElementId(element.id);
                                    setSelectedTarget("element");
                                    setRightTab("style");
                                  }}
                                  className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[11px] ${
                                    selectedElementId === element.id
                                      ? "bg-blue-100 text-blue-700"
                                      : "text-slate-500 hover:bg-slate-100"
                                  }`}
                                >
                                  {element.type === "image" ? (
                                    <ImageIcon size={12} />
                                  ) : element.type === "button" ? (
                                    <MousePointer2 size={12} />
                                  ) : element.type === "container" ? (
                                    <Box size={12} />
                                  ) : (
                                    <Type size={12} />
                                  )}
                                  <span className="capitalize">
                                    {element.type}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ASSETS PANEL */}
              {leftTab === "assets" && (
                <div>
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Image Assets
                  </h3>

                  <p className="mb-4 text-xs leading-5 text-slate-500">
                    Upload images through the selected section or image element settings. Uploaded images will appear here.
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {sections.flatMap((section) => {
                      const assets = [
                        ...(section.imageUrl
                          ? [
                              {
                                id: `${section.id}-section-image`,
                                url: section.imageUrl,
                                label: `${section.type} image`,
                              },
                            ]
                          : []),
                        ...(section.elements ?? [])
                          .filter((element) => element.imageUrl)
                          .map((element) => ({
                            id: element.id,
                            url: element.imageUrl!,
                            label: element.text,
                          })),
                      ];

                      return assets.map((asset) => (
                        <button
                          key={asset.id}
                          onClick={() => selectSection(section.id)}
                          className="overflow-hidden rounded-lg border border-slate-200 text-left hover:border-blue-400"
                        >
                          <img
                            src={asset.url}
                            alt={asset.label}
                            className="h-20 w-full object-cover"
                          />
                          <span className="block truncate p-2 text-[10px] text-slate-500">
                            {asset.label}
                          </span>
                        </button>
                      ));
                    })}
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* LEFT PANEL TOGGLE */}
        {!leftPanelOpen && (
          <button
            onClick={() => setLeftPanelOpen(true)}
            className="flex w-9 shrink-0 items-center justify-center border-r bg-white text-slate-500 hover:bg-slate-50"
            title="Open left panel"
          >
            <PanelLeft size={17} />
          </button>
        )}

        {/* CENTER CANVAS */}
        <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-slate-200 bg-[#f8fafc] px-4">
            <div className="flex items-center gap-2">
              {leftPanelOpen && (
                <button
                  onClick={() => setLeftPanelOpen(false)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-200"
                  title="Hide left panel"
                >
                  <PanelLeftClose size={15} />
                </button>
              )}
              <span className="text-[11px] font-medium text-slate-500">
                Canvas
              </span>
              <ChevronRight size={12} className="text-slate-300" />
              <span className="text-[11px] capitalize text-slate-500">
                {device}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              <Maximize2 size={12} />
              {device === "desktop"
                ? "Desktop preview"
                : device === "tablet"
                  ? "Tablet preview"
                  : "Mobile preview"}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto bg-[#e8ebf0] p-4 md:p-6">
            <div
              className={`mx-auto min-h-[650px] overflow-hidden bg-white shadow-lg transition-all duration-200 ${
                device === "mobile"
                  ? "w-[390px] max-w-full"
                  : device === "tablet"
                    ? "w-[768px] max-w-full"
                    : "w-full"
              }`}
            >
              {sections.length === 0 ? (
                <div className="flex min-h-[650px] flex-col items-center justify-center p-8 text-center">
                  <div className="mb-4 rounded-2xl bg-blue-50 p-5">
                    <Layout size={35} className="text-blue-500" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800">
                    Start building your website
                  </h2>
                  <p className="mt-2 max-w-sm text-sm text-slate-500">
                    Add a section from the left panel to begin designing your page.
                  </p>
                  <button
                    onClick={() => {
                      setLeftPanelOpen(true);
                      setLeftTab("add");
                    }}
                    className="mt-5 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Add your first section
                  </button>
                </div>
              ) : (
                sections.map((section) => {
                  const sectionDesign = getTargetDesign(
                    section,
                    "section",
                    device
                  );

                  const titleDesign = getTargetDesign(
                    section,
                    "title",
                    device
                  );

                  const subtitleDesign = getTargetDesign(
                    section,
                    "subtitle",
                    device
                  );

                  const buttonDesign = getTargetDesign(
                    section,
                    "button",
                    device
                  );

                  const selected =
                    selectedId === section.id && !selectedElementId;

                  const defaultBackground =
                    sectionColors[section.type] ?? "bg-white text-slate-900";

                  return (
                    <section
                      key={section.id}
                      onClick={() => {
                        setSelectedId(section.id);
                        setSelectedElementId(null);
                        setSelectedTarget("section");
                        setRightTab("style");
                      }}
                      onDragOver={(event) => {
                        if (draggedElementType) event.preventDefault();
                      }}
                      onDrop={(event) => {
                        event.preventDefault();

                        const type = event.dataTransfer.getData(
                          "application/builder-element"
                        ) as ElementType;

                        if (
                          ["text", "image", "button", "container"].includes(type)
                        ) {
                          addElement(section.id, type);
                        }

                        setDraggedElementType(null);
                      }}
                      style={{
                        width: sectionDesign.width || "100%",
                        minHeight:
                          sectionDesign.height &&
                          sectionDesign.height !== "auto"
                            ? sectionDesign.height
                            : undefined,
                        marginTop: sectionDesign.marginTop ?? 0,
                        marginBottom: sectionDesign.marginBottom ?? 0,
                        marginLeft: sectionDesign.marginLeft ?? 0,
                        marginRight: sectionDesign.marginRight ?? 0,
                        padding: sectionDesign.padding ?? 60,
                        backgroundColor:
                          sectionDesign.backgroundColor === "transparent"
                            ? undefined
                            : sectionDesign.backgroundColor,
                        boxSizing: "border-box",
                        position: "relative",
                        textAlign: sectionDesign.alignment || "center",
                      }}
                      className={`relative flex flex-col items-center justify-center transition ${
                        defaultBackground
                      } ${
                        selected
                          ? "outline outline-2 outline-blue-500 outline-offset-[-2px]"
                          : "hover:outline hover:outline-1 hover:outline-blue-300 hover:outline-offset-[-1px]"
                      } ${
                        draggedElementType
                          ? "outline outline-2 outline-dashed outline-blue-500"
                          : ""
                      }`}
                    >
                      {selected && (
                        <div className="absolute left-0 top-0 z-20 flex -translate-y-full items-center gap-1 rounded-t bg-blue-600 px-2 py-1 text-[10px] font-semibold text-white">
                          <Layers size={11} />
                          {section.type.toUpperCase()}
                          <span className="ml-1 opacity-70">
                            SECTION
                          </span>
                        </div>
                      )}

                      {section.imageUrl && (
                        <img
                          src={section.imageUrl}
                          alt={section.title || "Website section image"}
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelectedId(section.id);
                            setSelectedElementId(null);
                            setSelectedTarget("section");
                            setRightTab("style");
                          }}
                          className="mb-6 max-h-64 w-full max-w-xl rounded-xl object-cover"
                        />
                      )}

                      {section.type === "hero" && (
                        <span className="mb-4 rounded-full border border-current/30 px-4 py-1 text-xs">
                          WELCOME TO {websiteName.toUpperCase()}
                        </span>
                      )}

                      <h2
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedId(section.id);
                          setSelectedElementId(null);
                          setSelectedTarget("title");
                          setRightTab("style");
                        }}
                        style={{
                          ...responsiveStyle(titleDesign, false),
                          maxWidth: "100%",
                          cursor: "text",
                        }}
                        className={`mx-auto max-w-2xl ${
                          selectedId === section.id &&
                          selectedTarget === "title" &&
                          !selectedElementId
                            ? "outline outline-2 outline-blue-400"
                            : ""
                        }`}
                      >
                        {section.title}
                      </h2>

                      <p
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedId(section.id);
                          setSelectedElementId(null);
                          setSelectedTarget("subtitle");
                          setRightTab("style");
                        }}
                        style={{
                          ...responsiveStyle(subtitleDesign, false),
                          maxWidth: "100%",
                          cursor: "text",
                        }}
                        className={`mx-auto max-w-xl ${
                          selectedId === section.id &&
                          selectedTarget === "subtitle" &&
                          !selectedElementId
                            ? "outline outline-2 outline-blue-400"
                            : ""
                        }`}
                      >
                        {section.subtitle}
                      </p>

                      {section.type !== "footer" && (
                        <div
                          style={{
                            textAlign: buttonDesign.alignment || "center",
                            marginTop: buttonDesign.marginTop ?? 20,
                            marginBottom: buttonDesign.marginBottom ?? 0,
                          }}
                        >
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedId(section.id);
                              setSelectedElementId(null);
                              setSelectedTarget("button");
                              setRightTab("style");
                            }}
                            style={{
                              display: "inline-block",
                              width:
                                buttonDesign.width === "100%"
                                  ? "100%"
                                  : buttonDesign.width === "auto"
                                    ? "auto"
                                    : buttonDesign.width,
                              height:
                                buttonDesign.height === "auto"
                                  ? undefined
                                  : buttonDesign.height,
                              padding: buttonDesign.padding ?? 14,
                              color: buttonDesign.color || "#ffffff",
                              backgroundColor:
                                buttonDesign.backgroundColor === "transparent"
                                  ? "#4f46e5"
                                  : buttonDesign.backgroundColor || "#4f46e5",
                              borderRadius: buttonDesign.borderRadius ?? 8,
                              fontFamily: buttonDesign.fontFamily,
                              fontSize: buttonDesign.fontSize,
                              fontWeight: buttonDesign.fontWeight,
                              textAlign: buttonDesign.alignment,
                              marginLeft: buttonDesign.marginLeft,
                              marginRight: buttonDesign.marginRight,
                              border: "none",
                              cursor: "pointer",
                            }}
                            className={`${
                              selectedId === section.id &&
                              selectedTarget === "button" &&
                              !selectedElementId
                                ? "outline outline-2 outline-blue-400 outline-offset-2"
                                : ""
                            }`}
                          >
                            {section.buttonText}
                          </button>
                        </div>
                      )}

                      {section.type === "footer" && (
                        <p className="mt-6 text-xs opacity-70">
                          © {new Date().getFullYear()} {websiteName}. All rights reserved.
                        </p>
                      )}

                      <div className="w-full">
                        {(section.elements ?? []).map((element) =>
                          renderElement(element, section.id)
                        )}
                      </div>

                      {draggedElementType && (
                        <div className="mt-5 rounded-lg border-2 border-dashed border-blue-400 bg-blue-50/50 px-6 py-4 text-xs text-blue-700">
                          Drop {draggedElementType} here
                        </div>
                      )}
                    </section>
                  );
                })
              )}
            </div>
          </div>
        </main>

        {/* RIGHT PANEL */}
        {rightPanelOpen && (
          <aside className="flex w-[300px] shrink-0 flex-col border-l border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div>
                <h2 className="text-xs font-bold text-slate-800">
                  {selectedElement
                    ? "Element Settings"
                    : selectedTarget === "title"
                      ? "Heading"
                      : selectedTarget === "subtitle"
                        ? "Description"
                        : selectedTarget === "button"
                          ? "Button"
                          : "Section Settings"}
                </h2>
                <p className="mt-1 text-[10px] capitalize text-slate-400">
                  {selectedSection?.type ?? "No selection"} · {device}
                </p>
              </div>

              <button
                onClick={() => setRightPanelOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100"
                title="Hide style panel"
              >
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-2 border-b border-slate-200">
              <button
                onClick={() => setRightTab("style")}
                className={`flex items-center justify-center gap-2 border-b-2 py-3 text-xs font-semibold ${
                  rightTab === "style"
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-slate-400"
                }`}
              >
                <Palette size={15} />
                Style
              </button>

              <button
                onClick={() => setRightTab("content")}
                className={`flex items-center justify-center gap-2 border-b-2 py-3 text-xs font-semibold ${
                  rightTab === "content"
                    ? "border-blue-600 text-blue-700"
                    : "border-transparent text-slate-400"
                }`}
              >
                <Settings2 size={15} />
                Content
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {!selectedSection ? (
                <div className="py-16 text-center text-xs text-slate-400">
                  <MousePointer2 size={25} className="mx-auto mb-3" />
                  Select an element or section on the canvas.
                </div>
              ) : rightTab === "style" ? (
                <>
                  {!selectedElement && (
                    <div className="mb-3 grid grid-cols-4 gap-1">
                      {(
                        [
                          ["section", "Section"],
                          ["title", "Heading"],
                          ["subtitle", "Text"],
                          ["button", "Button"],
                        ] as const
                      ).map(([target, label]) => (
                        <button
                          key={target}
                          onClick={() => {
                            setSelectedTarget(target);
                            setSelectedElementId(null);
                          }}
                          className={`rounded-md border px-1 py-2 text-[10px] ${
                            selectedTarget === target
                              ? "border-blue-500 bg-blue-50 font-semibold text-blue-700"
                              : "border-slate-200 text-slate-500 hover:bg-slate-50"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  )}

                  {selectedElement && (
                    <div className="mb-3 rounded-md bg-blue-50 p-2 text-[11px] text-blue-700">
                      Editing element:{" "}
                      <strong className="capitalize">
                        {selectedElement.type}
                      </strong>
                    </div>
                  )}

                  <div className="mb-3 flex items-center justify-between rounded-lg border border-slate-200 p-2">
                    <span className="text-[11px] font-semibold text-slate-600">
                      Responsive settings
                    </span>

                    <div className="flex gap-1">
                      {(
                        [
                          ["desktop", Monitor],
                          ["tablet", Tablet],
                          ["mobile", Smartphone],
                        ] as const
                      ).map(([name, Icon]) => (
                        <button
                          key={name}
                          onClick={() => setDevice(name)}
                          title={name}
                          className={`rounded p-2 ${
                            device === name
                              ? "bg-blue-100 text-blue-700"
                              : "text-slate-400 hover:bg-slate-100"
                          }`}
                        >
                          <Icon size={15} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {renderStylePanel()}

                  {selectedElement && (
                    <button
                      onClick={() =>
                        deleteElement(
                          selectedSection.id,
                          selectedElement.id
                        )
                      }
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-red-200 py-2.5 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Delete Element
                    </button>
                  )}
                </>
              ) : (
                <div className="space-y-4">
                  {selectedElement ? (
                    <>
                      <label className="block text-xs font-semibold text-slate-600">
                        Element text
                        <textarea
                          value={selectedElement.text}
                          onChange={(event) =>
                            updateElement(
                              selectedSection.id,
                              selectedElement.id,
                              event.target.value
                            )
                          }
                          rows={4}
                          className="mt-2 w-full rounded-md border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-500"
                        />
                      </label>

                      {selectedElement.type === "image" && (
                        <div className="space-y-3">
                          {selectedElement.imageUrl && (
                            <img
                              src={selectedElement.imageUrl}
                              alt="Element"
                              className="h-36 w-full rounded-lg object-cover"
                            />
                          )}

                          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed p-4">
                            <Upload size={20} />
                            <span className="text-xs">
                              Upload / Replace Image
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              className="hidden"
                              onChange={handleElementImageUpload}
                            />
                          </label>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                          Section type
                        </label>
                        <div className="rounded-md bg-slate-100 p-3 text-sm capitalize">
                          {selectedSection.type}
                        </div>
                      </div>

                      {selectedTarget === "section" && (
                        <div>
                          <label className="mb-2 block text-xs font-semibold text-slate-600">
                            Section image
                          </label>

                          {selectedSection.imageUrl && (
                            <div className="relative mb-3">
                              <img
                                src={selectedSection.imageUrl}
                                alt="Section"
                                className="h-36 w-full rounded-lg object-cover"
                              />
                              <button
                                onClick={removeSectionImage}
                                className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          )}

                          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed p-4">
                            <Upload size={20} />
                            <span className="text-xs">
                              Upload / Replace image
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              className="hidden"
                              disabled={uploading}
                              onChange={handleSectionImageUpload}
                            />
                          </label>
                        </div>
                      )}

                      {(selectedTarget === "section" ||
                        selectedTarget === "title") && (
                        <label className="block text-xs font-semibold text-slate-600">
                          Heading
                          <textarea
                            value={selectedSection.title}
                            onChange={(event) =>
                              updateSection(
                                selectedSection.id,
                                "title",
                                event.target.value
                              )
                            }
                            rows={3}
                            className="mt-2 w-full rounded-md border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-500"
                          />
                        </label>
                      )}

                      {(selectedTarget === "section" ||
                        selectedTarget === "subtitle") && (
                        <label className="block text-xs font-semibold text-slate-600">
                          Description
                          <textarea
                            value={selectedSection.subtitle}
                            onChange={(event) =>
                              updateSection(
                                selectedSection.id,
                                "subtitle",
                                event.target.value
                              )
                            }
                            rows={4}
                            className="mt-2 w-full rounded-md border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-500"
                          />
                        </label>
                      )}

                      {(selectedTarget === "section" ||
                        selectedTarget === "button") && (
                        <label className="block text-xs font-semibold text-slate-600">
                          Button text
                          <input
                            value={selectedSection.buttonText}
                            onChange={(event) =>
                              updateSection(
                                selectedSection.id,
                                "buttonText",
                                event.target.value
                              )
                            }
                            className="mt-2 w-full rounded-md border border-slate-200 p-3 text-sm font-normal outline-none focus:border-blue-500"
                          />
                        </label>
                      )}
                    </>
                  )}

                  <div className="rounded-lg bg-blue-50 p-3 text-xs leading-5 text-blue-700">
                    <Check size={15} className="mb-2" />
                    Content changes are reflected immediately in the canvas. Click Save Draft to store them.
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}

        {!rightPanelOpen && (
          <button
            onClick={() => setRightPanelOpen(true)}
            className="flex w-9 shrink-0 items-center justify-center border-l bg-white text-slate-500 hover:bg-slate-50"
            title="Open style panel"
          >
            <Settings2 size={17} />
          </button>
        )}
      </div>
    </div>
  );
}
