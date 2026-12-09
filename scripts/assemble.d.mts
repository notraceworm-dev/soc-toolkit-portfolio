export interface SiblingApp {
  folder: string;
  number: string;
  slug: string;
  dir: string;
  hasPackageJson: boolean;
  hasDist: boolean;
}

export interface BuildPlan {
  included: SiblingApp[];
  skipped: Array<{ folder: string; reason: string }>;
}

export declare const SELF_FOLDER: string;

export declare function slugFromFolder(folder: string): { number: string; slug: string } | null;

export declare function discoverSiblingApps(rootDir: string): Promise<SiblingApp[]>;

export declare function planBuild(
  apps: SiblingApp[],
  options?: { only?: string[] },
): BuildPlan;

export declare function copyDir(src: string, dest: string): Promise<void>;
