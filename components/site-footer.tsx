import Image from "next/image";

export function SiteFooter() {
  return (
    <footer className="bg-surface-container-low border-t border-outline-variant py-12 mt-auto">
      <div className="max-w-container-max mx-auto px-margin-mobile lg:px-margin-desktop">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Image
              src="/logo.jpg"
              alt="CampusFlow logo"
              width={24}
              height={24}
              className="h-6 w-6 rounded object-cover grayscale opacity-70"
            />
            <span className="font-label-md text-on-surface-variant">
              CampusFlow Management
            </span>
          </div>
          <p className="text-label-sm font-label-sm text-on-surface-variant">
            © {new Date().getFullYear()} Modern Law College. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
