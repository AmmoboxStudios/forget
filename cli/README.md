# Forget CLI

Command-line interface for creating and reading self-destructing encrypted notes using the Forget backend.

## Features

- **Client-side AES-GCM encryption** - Notes are encrypted locally before being sent
- **Self-destructing** - Notes are deleted immediately after being read
- **Simple commands** - Easy-to-use CLI interface
- **Compatible with web app** - Create notes in CLI, read in browser, and vice versa

## Installation

### Install from source

```bash
cd cli
npm install
npm link
```

This will make the `forget` command available globally.

To uninstall:
```bash
npm unlink -g forget-cli
```

## Usage

### Create a note

```bash
forget create "This is a secret message"
```

**Options:**
- `-u, --url <url>` - Backend URL (default: http://localhost:8787)

**Example with custom backend:**
```bash
forget create "Secret message" -u https://forget.example.com
```

**Output:**
```
✓ Note created successfully!

Shareable URL:
http://localhost:8787/forget?noteId=abc123#dGhpc2lzYXNlY3JldGtleQ==

⚠ Warning: This note will self-destruct after being read once!
```

### Read a note

You can read a note in two ways:

#### 1. Using the full URL (recommended)
```bash
forget read "http://localhost:8787/forget?noteId=abc123#dGhpc2lzYXNlY3JldGtleQ=="
```

#### 2. Using noteId and key separately
```bash
forget read abc123 dGhpc2lzYXNlY3JldGtleQ==
```

**Options:**
- `-u, --url <url>` - Backend URL (default: http://localhost:8787, only used when providing noteId + key)

**Output:**
```
Retrieving note...

✓ Note retrieved and decrypted successfully!

--- Note Content ---
This is a secret message
--------------------

⚠ This note has been deleted from the server
```
