# Using a CDN

A page without a bundler or npm can load xoe-validator from a CDN, such as
jsDelivr or unpkg, with a `<script>` tag. The library has no dependencies, so
one file is all it needs.

## As an ES module

```html
<script type="module">
  import xoe, {
    toFieldErrors,
  } from "https://cdn.jsdelivr.net/npm/@x-ops-easy/xoe-validator@0.1.0/dist/xoe-validator.es.js";

  const login = xoe.object({
    email: xoe.string().email(),
    password: xoe.string().minLength(8),
  });

  const result = login.validate({ email: "ana@example", password: "secret" });
  if (result.type === "error") {
    console.log(toFieldErrors(result.value));
    // { email: ["..."], password: ["..."] }
  }
</script>
```

The imports are the same as from the npm package: the default export `xoe` and
the named exports.

## As a classic script

For a page that doesn't use modules, the UMD build defines one global,
`XOEValidator`:

```html
<script src="https://cdn.jsdelivr.net/npm/@x-ops-easy/xoe-validator@0.1.0/dist/xoe-validator.umd.js"></script>
<script>
  const xoe = XOEValidator.default;
  const { toFieldErrors } = XOEValidator;

  const result = xoe.string().email().validate("ana@example");
</script>
```

`XOEValidator.default` is the `xoe` object, and the named exports are next to
it.

## The version in the URL

Keep an exact version in the URL (`@0.1.0`): before 1.0.0, a minor version can
change the API, see [CHANGELOG.md](../CHANGELOG.md).

For version 0.1.0, the URL needs the path of the file, as above: without it, the
CDN serves the CommonJS build, which doesn't run in browsers. Later versions
serve the UMD build for the URL without a path too
(`https://cdn.jsdelivr.net/npm/@x-ops-easy/xoe-validator@<version>`). On unpkg
the paths are the same: `https://unpkg.com/@x-ops-easy/xoe-validator@0.1.0/dist/xoe-validator.umd.js`.

## What a CDN doesn't give you

- Types: TypeScript and the editor don't know the types of a file loaded from a
  URL. Install the package to get them.
- A smaller bundle: the page loads the whole library, about 18.5 KB minified and
  gzipped. With a bundler, [named imports](../README.md#named-imports) leave out
  the validators you don't use.
- Independence: the page depends on the CDN. To serve the file yourself, copy
  it from `dist/` of the npm package.
