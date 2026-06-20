import { readDir } from '@tauri-apps/api/fs'
import * as tagFun from './tags'

// scan dataset.inputFolders for images
const filetypes = ['jpg', 'jpeg', 'png']

const isFileTypeAllowed = (name) => filetypes.indexOf(name.split('.').pop().toLowerCase()) >= 0

const addOrReturn = (path, dataset) => {
  const index = dataset.images.findIndex(i => i.path === path)
  if (index < 0) {
    const img = {
      path
    }
    dataset.images.push(img)
    return img
  } else {
    // note that we've seen the image
    return dataset.images[index]
  }
}

const flatten = (flattened, files) => {
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    flattened.push(file)
    if (file.children) flatten(flattened, file.children)
  }
  return flattened
}

export const rescanImageFolders = async (dataset) => {

  // we store which images we've found
  const seen = new Set()

  // scan all folders for images
  const folders = dataset.inputFolders
  console.log(`[rescanImageFolders] Scanning ${folders.length} folder(s)...`)
  
  for (let i = 0; i < folders.length; i++) {
    const folder = folders[i]
    console.log(`[rescanImageFolders] Reading folder: ${folder}`)
    try {
      const files = await readDir(folder, { recursive: true })
      // each returned file can have a children array which contains more files
      // flatten files array
      const flattened = flatten([], files)
      console.log(`[rescanImageFolders] Found ${flattened.length} total entries (files + dirs)`)
      
      for (let j = 0; j < flattened.length; j++) {
        const file = flattened[j]
        
        // Skip directories (they have children property)
        if (file.children) {
          console.log(`[rescanImageFolders] Skipping directory: ${file.name}`)
          continue
        }

        // ensure only files with allowed filetypes are added
        if (!isFileTypeAllowed(file.name)) {
          console.log(`[rescanImageFolders] Skipping non-image file: ${file.name}`)
          continue
        }
        
        console.log(`[rescanImageFolders] Adding image: ${file.path}`)
        const img = addOrReturn(file.path, dataset)
        // add to seen
        seen.add(img)
      }
    } catch (e) {
      console.error(`[rescanImageFolders] Error reading folder ${folder}:`, e)
    }
  }

  console.log(`[rescanImageFolders] Found ${seen.size} total images`)

  // remove all unseen images
  dataset.images = dataset.images.filter(i => seen.has(i))

  // conform all image shapes
  dataset.images.forEach(i => {
    i.tags = i.tags || []
    if (i.custom === undefined) i.custom = ''
    if (i.export === undefined) i.export = true

    // sanitize tags, ensure they are all unique, integers and found in dataset.tags
    i.tags = i.tags.map(t => parseInt(t)).filter(t => !isNaN(t) && tagFun.resolveTagId(dataset, t))
  })

}

export const getImageDescription = (dataset, image) => {

  // take dataset.description, which is constructed like "some description {tag1} more description {tag2}"
  // use regex replace to look up every tag group in the string, defined by curly braces
  let result = dataset.descriptionString.replace(/{([^}]+)}/g, (match, name) => {
    // exception for custom tag
    if (name.toLowerCase() === 'custom') return image.custom
    try {
      const { tags, tagGroup } = resolveTagsFromGroupString(name, dataset, image)
      // if there are multiple tags, return them with spaces
      return tagGroup.prefix + tags.map(t => tagFun.resolveTagId(dataset, t).name).join(tagGroup.join) + tagGroup.suffix
    } catch {
      return ''
    }

  })

  // remove any double spaces
  result = result.replace(/\s\s+/g, ' ')

  // remove any spaces in front of commas
  result = result.replace(/\s,/g, ',')

  // turn any repeated commas into a single comma
  result = result.replace(/,+/g, ',')

  // ensure that any comma is followed by a space
  result = result.replace(/,/g, ', ')

  return result
}

const resolveTagsFromGroupString = (str, dataset, image) => {
  const name = str.toLowerCase()
  const tagGroup = dataset.tagGroups.find(g => g.name.toLowerCase() === name)
  if (!tagGroup) throw new Error(`Tag group "${name}" not found`)

  // figure out which tags from this group the image has in its .tags array
  const tags = image.tags.filter(t => tagGroup.tags.indexOf(t) >= 0)
  // if there are no tags, throw
  if (tags.length === 0) throw new Error(`Image "${image.path}" does not have a tag from group "${tagGroup.name}"`)
  return { tags, tagGroup }
}

export const getImageExportPath = (dataset, image, filtered) => {
  // similarly to getImageDescription, but ignores suffixes and prefixes
  // throws when an image does not have a tag from a tag group required in the path
  let result = dataset.exportPath.replace(/{([^}]+)}/g, (match, str) => {

    // check if it is a number string (N.../...)
    const num = str.match(/(\d+)\/(.*)/)
    if (num) {
      // if so, return the integer
      const [, n, name] = num
      const { tags } = resolveTagsFromGroupString(name, dataset, image)
      // count how many images in the dataset have the tags that we also have in this group
      const number = filtered.filter(img => img.tags.some(t => tags.indexOf(t) >= 0)).length
      return Math.ceil(parseInt(n) / number)
    } else {
      const { tags } = resolveTagsFromGroupString(str, dataset, image)
      // throw error if no tag was found
      if (tags.length === 0) throw new Error(`Image "${image.path}" needs one tag from group "${str}" which is required for export path`)
      // return tags. throw an error if multiple tags are found
      if (tags.length > 1) throw new Error(
        `Image "${image.path}" has multiple tags from group "${str}". Must have exactly one for export path`)
      return tagFun.resolveTagId(dataset, tags[0]).name
    }

  })

  // normalize path
  result = result.replace('/', '\\')

  // if it doesnt end with a trailing slash, add one
  if (!result.endsWith('\\')) result += '\\'

  return result
}