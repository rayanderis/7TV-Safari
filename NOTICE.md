# Attribution

7TV Safari is an unofficial adaptation of [7TV Web Extension 3](https://github.com/SevenTV/Extension) by SEVENTV SARL and contributors. Its [upstream license](https://github.com/SevenTV/Extension/blob/master/LICENSE.md) is reproduced in [LICENSE.md](LICENSE.md), including the Commons Clause condition. These terms also apply to the Safari adaptation in this repository.

The local build targets the [official Chrome extension](https://chromewebstore.google.com/detail/7tv/ammjkodgmmoknidbanneddgankgfejfh) version 3.1.27. The repository does not include a copy of the Chrome package. The setup tool copies unchanged resources from the user's own installation. Those resources, logos, fonts, emoji and third-party dependencies remain subject to their respective licenses and notices.

The Safari port changes the manifest, replaces the content-script startup path, bundles JavaScript modules for Safari, changes the worker connection and recovery behavior, and adds a native macOS host and toolbar diagnostics. The generated bundle and bridge identify those changes. The manifest description records its adaptation.

Keep the complete license, attribution notices, applicable third-party terms and modification notices with any redistribution. The software may not be sold as defined in the Commons Clause. Names and trademarks belong to their respective owners.
