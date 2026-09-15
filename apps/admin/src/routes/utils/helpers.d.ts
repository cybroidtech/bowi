export declare function slugify(text: any): any;
export declare function removeHyphensAndCapitalize(str: string): string;
export declare function toKebabCase(inputString: string): string;
export declare function splitAndCapitalize(text: string): string;
/**
 * Capitalizes the first letter of a given string.
 *
 * @param {string} str - The input string.
 * @return {string} The input string with the first letter capitalized.
 */
export declare const capitalizeFirstLetter: (str: string) => string;
export declare function copyToClipboard(text: string): Promise<void>;
export declare function toUpperSnakeCase(text: string): string;
export declare const isGeneratedCodeOverflow: (code: string) => boolean;
export declare const isSvelteOverflow: (sveltefile: string, exampleModules: Record<string, string>) => boolean;
/**
 * Returns an array of file names from the `fileList` that include the specified `dirName`.
 *
 * @param {string} dirName - The directory name to filter the file list by.
 * @return {string[]} An array of file names without extensions.
 */
export declare function replaceLibImport(componentString: string): string;
export declare function getExampleFileName(selectedExample: string, exampleArr: {
    name: string;
}[]): string;
