# A2UIClient

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.1.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Local LLM backend

Start the Llama for Windows local API server and load a model before starting the backend. The backend uses the OpenAI-compatible API at `http://127.0.0.1:9931/v1`; its model identifier and endpoint are configured in `A2UIBackend\appsettings.json`. The default model must be downloaded and available in Llama. Change `LocalLlm:Model` to the exact ID exposed by the local server's `/v1/models` endpoint when using a different model. No OpenCode Zen API key is needed.

Run the backend from the `A2UIBackend` directory with `dotnet run`, then start the Angular development server as described above. Keep the Llama server running while using the chat. The backend listens on `http://localhost:5000` by default; if `A2UI_URL` is set to a different address, update the frontend agent URL to match.

The simplified A2UI renderer accepts root card children either as component IDs referencing the `components` array or as component objects embedded directly in `children`.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
