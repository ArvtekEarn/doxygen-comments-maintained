# Doxygen Documentation Generator (Maintained): Generate Doxygen Comments in VS Code

Type `/**` and press Enter above a C, C++ or CUDA function, class or file: you get a Doxygen comment with
`@brief`, `@param`, `@tparam` and `@return` filled in.

**Docs and migration guide:** https://arvtekearn.github.io/doxygen-comments-maintained/ (moving from the original, settings, fixes, FAQ).

This is a maintained fork of [Doxygen Documentation Generator](https://github.com/cschlosser/doxdocgen) by
Christoph Schlosser (MIT), whose last release was in 2022. It is a drop-in replacement: it reads the same
`doxdocgen.*` settings, so your configuration carries over. Disable the original after installing this one
(the extension offers to show it to you), or both will write a comment.

## What's new in the maintained fork

| | Setting | Upstream issue |
|---|---|---|
| `@param[in]` / `@param[in,out]` from the parameter's constness (values, `const T*`, `const T&`, `T&&` → `[in]`; `T*`, `T&`, `T[]` → `[in,out]` or `[out]`) | `doxdocgen.generic.paramDirection`, `doxdocgen.generic.mutableParamDirection` | #122, #277 |
| `{type}` and `{direction}` placeholders in `paramTemplate`, e.g. `"@param {param} ({type}) "` | `doxdocgen.generic.paramTemplate` | #267 |
| `@retval true` / `@retval false` for `bool` returns | `doxdocgen.generic.useRetvalForBool` | #201, #311 |
| `\brief` / `\param` style instead of `@` | `doxdocgen.generic.commandPrefix` | #259 |
| One-setting comment styles: `/** */`, Qt `/*! */`, `///`, `//!` | `doxdocgen.c.commentStyle` | #259 |
| Command suggestions in `.c` and `.h` files (C language), not only C++; group and structural commands (`@defgroup`, `@ingroup`, `@addtogroup`, `@class`, `@fn`…) | | #270, #252, #255 |
| GCC `__attribute__((…))` and MSVC `__declspec(…)` no longer break parsing | | #249 |
| A `bool*` return is documented as `@return bool*`, not true/false | | |
| Works in Restricted Mode (untrusted folders); only the git author lookup is skipped there | | |
| Offers once to switch off the C/C++ extension's own `/**` generator, which otherwise collides with this one | | #321, #323 |
| No runtime dependencies (bundled, ~120 kB); tested on current VS Code | | |

Example with `"doxdocgen.generic.paramDirection": true`:

```c
/**
 * @brief 
 * 
 * @param[in,out] buf 
 * @param[in] len 
 * @return size_t 
 */
size_t uart_read(uint8_t *buf, const size_t len);
```

Bugs and requests: [issues](https://github.com/ArvtekEarn/doxygen-comments-maintained/issues).

## Features

### Alignment

![Alignment](images/alignment.gif)

For how this works, see the [CHANGELOG.md](https://github.com/cschlosser/doxdocgen/blob/master/CHANGELOG.md#alignment)

### Attributes

![Attribute](images/attributes.gif)

### Con- and Destructors

![Constructor](images/ctor.gif)
![Destructor](images/dtor.gif)

### Extensive customization

![options](images/options.gif)
![xml options](images/opts-xml.gif)
![order of commands](images/opt-order.gif)

### File descriptions

![file description](images/file.gif)

### Function pointers

![func_ptr](images/function_ptr.gif)

### Operators

![Operator](images/operator.gif)
![Delete Operator](images/op-delete.gif)

### Parameters

![Simple Parameter](images/param_simple.gif)
![Long Parameter](images/long-param.gif)

### Return types

![Bool return val](images/bool.gif)
![Declaration](images/declaration.gif)

### Smart text

![Smart text CTor](images/smartTextCtor.gif)
![Smart text Custom](images/smartTextCustom.gif)
![Smart text Getter](images/smartTextGet.gif)

Supported smart text snippets:

* Constructors

* Destructors

* Getters

* Setters

* Factory methods

Each of them can be configured with its own custom text and you can decide if the addon should attempt to split the name of the method according to its case.

#### Trailing

![Trailing return](images/trailing.gif)

### Templates

![Template method](images/template.gif)
![Template class](images/template-class.gif)

### Auto-complete doxygen commands

![Auto complete doxygen](images/doxygen-auto-complete.gif)


## Config options

```jsonc
{
  // Comment style preset: "custom" (use the four settings below), "javadoc", "qt", "tripleSlash", "exclamation".
  "doxdocgen.c.commentStyle": "custom",

  // The prefix that is used for each comment line except for first and last.
  "doxdocgen.c.commentPrefix": " * ",

  // Smart text snippet for factory methods/functions.
  "doxdocgen.c.factoryMethodText": "Create a {name} object",

  // The first line of the comment that gets generated. If empty it won't get generated at all.
  "doxdocgen.c.firstLine": "/**",

  // Smart text snippet for getters.
  "doxdocgen.c.getterText": "Get the {name} object",

  // The last line of the comment that gets generated. If empty it won't get generated at all.
  "doxdocgen.c.lastLine": " */",

  // Smart text snippet for setters.
  "doxdocgen.c.setterText": "Set the {name} object",

  // Doxygen comment trigger. This character sequence triggers generation of Doxygen comments.
  "doxdocgen.c.triggerSequence": "/**",

  // Smart text snippet for constructors.
  "doxdocgen.cpp.ctorText": "Construct a new {name} object",

  // Smart text snippet for destructors.
  "doxdocgen.cpp.dtorText": "Destroy the {name} object",

  // The template of the template parameter Doxygen line(s) that are generated. If empty it won't get generated at all.
  "doxdocgen.cpp.tparamTemplate": "@tparam {param} ",

  // File copyright documentation tag.  Array of strings will be converted to one line per element.  Can template {year}.
  "doxdocgen.file.copyrightTag": [
    "@copyright Copyright (c) {year}"
  ],

  // Additional file documentation. One tag per line will be added. Can template `{year}`, `{date}`, `{author}`, `{email}` and `{file}`. You have to specify the prefix.
  "doxdocgen.file.customTag": [],

  // The order to use for the file comment. Values can be used multiple times. Valid values are shown in default setting.
  "doxdocgen.file.fileOrder": [
    "file",
    "author",
    "brief",
    "version",
    "date",
    "empty",
    "copyright",
    "empty",
    "custom"
  ],

  // The template for the file parameter in Doxygen.
  "doxdocgen.file.fileTemplate": "@file {name}",

  // Version number for the file.
  "doxdocgen.file.versionTag": "@version 0.1",

  // Set the e-mail address of the author.  Replaces {email}.
  "doxdocgen.generic.authorEmail": "you@domain.com",

  // Set the name of the author.  Replaces {author}.
  "doxdocgen.generic.authorName": "your name",

  // Set the style of the author tag and your name.  Can template {author} and {email}.
  "doxdocgen.generic.authorTag": "@author {author} ({email})",

  // If this is enabled a bool return value will be split into true and false return param.
  "doxdocgen.generic.boolReturnsTrueFalse": true,

  // The template of the brief Doxygen line that is generated. If empty it won't get generated at all.
  "doxdocgen.generic.briefTemplate": "@brief {text}",

  // The format to use for the date.
  "doxdocgen.generic.dateFormat": "YYYY-MM-DD",

  // The template for the date parameter in Doxygen.
  "doxdocgen.generic.dateTemplate": "@date {date}",

  // Decide if you want to get smart text for certain commands.
  "doxdocgen.generic.generateSmartText": true,

  // Whether include type information at return.
  "doxdocgen.generic.includeTypeAtReturn": true,

  // How many lines the plugin should look for to find the end of the declaration. Please be aware that setting this value too low could improve the speed of comment generation by a very slim margin but the plugin also may not correctly detect all declarations or definitions anymore.
  "doxdocgen.generic.linesToGet": 20,

  // The order to use for the comment generation. Values can be used multiple times. Valid values are shown in default setting.
  "doxdocgen.generic.order": [
    "brief",
    "empty",
    "tparam",
    "param",
    "return",
    "custom",
    "version",
    "author",
    "date",
    "copyright"
  ],

  // Custom tags to be added to the generic order. One tag per line will be added. Can template `{year}`, `{date}`, `{author}`, `{email}` and `{file}`. You have to specify the prefix.
  "doxdocgen.generic.customTags": [],

  // The template of the param Doxygen line(s) that are generated. If empty it won't get generated at all.
  "doxdocgen.generic.paramTemplate": "@param {param} ",

  // The template of the return Doxygen line that is generated. If empty it won't get generated at all.
  "doxdocgen.generic.returnTemplate": "@return {type} ",

  // Decide if the values put into {name} should be split according to their casing.
  "doxdocgen.generic.splitCasingSmartText": true,

  // Array of keywords that should be removed from the input prior to parsing.
  "doxdocgen.generic.filteredKeywords": [],

  // Substitute {author} with git config --get user.name.
  "doxdocgen.generic.useGitUserName": false,

  // Substitute {email} with git config --get user.email.
  "doxdocgen.generic.useGitUserEmail": false,

  // Provide intellisense and snippet for doxygen commands
  "doxdocgen.generic.commandSuggestion": true,

  // Add `\\` in doxygen command suggestion for better readability (need to enable commandSuggestion)
  "doxdocgen.generic.commandSuggestionAddPrefix": false,

  // Maintained fork: write commands as "@" or "\\".
  "doxdocgen.generic.commandPrefix": "@",

  // Maintained fork: add [in] / [in,out] to @param from the parameter's constness.
  "doxdocgen.generic.paramDirection": false,

  // Maintained fork: direction for non-const pointer, reference and array parameters: "[in,out]", "[out]" or "[in]".
  "doxdocgen.generic.mutableParamDirection": "[in,out]",

  // Maintained fork: "@retval true" / "@retval false" for bool returns.
  "doxdocgen.generic.useRetvalForBool": false,
}
```

## Support

Free and open source, and it stays free. If it saves you time, you can [chip in what you like](https://arvtek.gumroad.com/l/support) (pay what you want): it pays for the fixes and for testing each new VS Code release.

## Credits

Original extension: [Christoph Schlosser](https://github.com/cschlosser), [Rowan Goemans](https://github.com/rowanG077)
and the doxdocgen contributors (MIT). Maintained fork: [ArvtekEarn](https://github.com/ArvtekEarn).

---

Built with AI coding agents; every release is reviewed and approved by the maintainer.
