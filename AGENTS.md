## Important

- Read `@README.md` before you start making any changes
- Wherever I say 'Refer project malivrin' use my past project malivrin on location: `C:\Users\user\Desktop\Projects\malivrin` as a reference for structure, implementation and everything you might need it on.
- Before you build any feature, review and refer the same feature on project malivrin to see how it is implemented
- Files naming follows 'kebab-case' system
- Create reusable components whenever necessary
- Ensure proper metadata for every page created
- Use 'shadcn' components whenever necessary, you have permission to install any that you want. Only create custom components when they are not found in shadcn ui components.
- Module Design
  - `modules/{name}` - module with 'name' directory
  - `modules/{name}/components/` - all modules related components (like `modal`, `cards`)
  - `modules/{name}/hooks.ts` - all modules related hooks
  - `modules/{name}/router.ts` - all modules related router (trpc)
  - `modules/{name}/schema.ts` - all modules related schema
