'use client'
import { useState, useRef } from 'react'
import { flushSync } from 'react-dom'
import Link from "next/link"
// App Router uses `usePathname` from `next/navigation` instead of Pages Router's `next/router`.
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"

import Logo from "./Logo"
import { DZoneIcon, GithubIcon, LinkedInIcon, MediumIcon, MoonIcon, SunIcon, TwitterIcon } from "./Icons";
import { anurati, quantum } from "./Layout";
import useThemeSwitcher from "@/components/hooks/useThemeSwitcher"

const CustomLink = ({ href, title, className="" }) => {
    const pathname = usePathname();
    return (
        <Link href={href} aria-current={pathname === href ? "page" : undefined} className={`${className} relative group ${quantum.variable}`}>
            {title}
            <span className={`h-[1px] inline-block bg-dark absolute left-0 
            -bottom-0.5 group-hover:w-full transition-[width] ease duration-300 dark:bg-light
            ${pathname === href ? 'w-full' : 'w-0'}`}>
                &nbsp;
            </span>
        </Link>
    )
} 

const CustomAnchor = ({ href, children, helperText }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    if (helperText) {
      setMousePosition({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseEnter = () => {
    if (helperText) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    if (helperText) {
      setIsHovered(false);
    }
  };

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={helperText}
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      whileHover={{ y: -8, scale: 1.2 }}
      whileTap={{ scale: 0.9 }}
      className="w-6 mx-3 sm:mx-2 relative"
    >
      {children}
      {helperText && isHovered && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
          style={{
            position: "fixed",
            left: mousePosition.x + 15,
            top: mousePosition.y + 15,
            pointerEvents: "none",
            zIndex: 9999,
          }}
          className="bg-gray-800 text-gray-700 dark:text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap"
        >
          {helperText}
        </motion.div>
      )}
    </motion.a>
  );
};

const SocialMediaLinks = [
  {
    icon: <LinkedInIcon />,
    link: "https://www.linkedin.com/in/guhaprasaanthnandagopal/",
    label: "LinkedIn"
  },
  {
    icon: <GithubIcon />,
    link: "https://github.com/guhandelta",
    label: "GitHub"
  },
  {
    icon: <TwitterIcon />,
    link: "https://x.com/guhandelta",
    label: "Twitter"
  },
  {
    icon: <MediumIcon />,
    link: "https://medium.com/@guhaprasaanth",
    label: "Medium"
  },
  {
    icon: <DZoneIcon />,
    link: "https://dzone.com/users/5292216/guhaprasaanth.html",
    label: "DZone"
  },
];

 // Define navigation links as an array of objects
  const NavLinks = [
    { href: "/", title: "Home", style:"mr-4 lg:mr-3 sm:mr-2" },
    { href: "/about", title: "About", style:"mx-4 lg:mx-3 sm:mx-2" },
    { href: "/experience", title: "Experience", style:"mx-4 lg:mx-3 sm:mx-2" },
    { href: "/Projects", title: "Projects", style:"mx-4 lg:mx-3 sm:mx-2" },
    { href: "/videos", title: "Videos" },
    { href: "/Articles", title: "Articles", style:"ml-4 lg:ml-3 sm:ml-2" },
  ];

const Navbar = () => {

    const [ mode, setMode ] = useThemeSwitcher();

    const handleThemeToggle = (event) => {
      const nextMode = mode === "light" ? "dark" : "light";
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Progressive enhancement: fall back to an instant theme switch when the browser
      // doesn't support View Transitions or when the user prefers reduced motion.
      if (!document.startViewTransition || reducedMotion) {
        setMode(nextMode);
        return;
      }

      // Anchor the circular reveal at the exact center of the theme toggle button
      // (using getBoundingClientRect so keyboard Enter/Space activation also originates here).
      const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
      const x = left + width / 2;
      const y = top + height / 2;

      // Calculate the distance to the farthest viewport corner so the circle covers the entire screen.
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      // Scope custom ::view-transition-* overrides to theme toggles only.
      document.documentElement.classList.add("theme-transition");

      // Capture the current theme snapshot, then synchronously apply both the `.dark` class
      // and React state via flushSync so the new snapshot includes updated colors and the toggled icon.
      const transition = document.startViewTransition(() => {
        document.documentElement.classList.toggle("dark", nextMode === "dark");
        flushSync(() => setMode(nextMode));
      });

      // Once both old and new snapshots are ready, expand the new theme outward from the button.
      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 500,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});

      // Clean up the scoping class after the transition finishes (or is interrupted by a rapid click).
      transition.finished.finally(() => {
        document.documentElement.classList.remove("theme-transition");
      });
    };

  return (
    <header 
        className="w-full px-32 py-8 font-medium grid grid-cols-[1fr_auto_1fr] lg:grid-cols-1 gap-4 items-center text-black dark:text-light xl:px-24 lg:px-16 md:px-12 sm:px-8 lg:py-6 md:py-4 sm:py-4 text-lg lg:text-base md:text-base sm:text-base"
    >
        <nav className="justify-self-start lg:justify-self-center flex flex-wrap justify-center gap-4">
            {NavLinks.map(({ href, title }) => <CustomLink key={href} href={href} title={title} className="whitespace-nowrap" />)}
            

</nav>
        <div className="justify-self-center sm:mb-4">
            <Logo />
        </div>
        <nav className="justify-self-end lg:justify-self-center flex items-center justify-center flex-wrap">
            {SocialMediaLinks.map(({ icon, link, label }) => (
              <CustomAnchor href={link} helperText={label} key={link}>
                {icon}                           
              </CustomAnchor>
            ))}
            
            <button
                aria-label={mode === "dark" ? "Use light theme" : "Use dark theme"}
                onClick={handleThemeToggle}
                className={`ml-3 flex items-center justify-center rounded-full p-1 
                ${mode==="light" ? "bg-dark text-light" : "bg-light text-dark"}`}
            >
                {
                    mode === "dark" ?
                        <SunIcon className={"fill-dark"} />
                        :
                        <MoonIcon className={"fill-dark"} />
                }
            </button>
        </nav>
    </header>
  )
}

export default Navbar