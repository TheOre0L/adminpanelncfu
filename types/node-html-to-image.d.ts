declare module "node-html-to-image" {
  interface NodeHtmlToImageOptions {
    html: string;
    type?: "png" | "jpeg";
    quality?: number;
    transparent?: boolean;
    encoding?: "base64" | "binary";
    puppeteerArgs?: {
      headless?: boolean;
      defaultViewport?: {
        width: number;
        height: number;
      };
      args?: string[];
    };
  }

  function nodeHtmlToImage(
    options: NodeHtmlToImageOptions
  ): Promise<Buffer | string>;

  export = nodeHtmlToImage;
}
