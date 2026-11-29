'use client'

import type { Category } from '@/lib/domain'

import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import { Tree, getBackendOptions, MultiBackend, type NodeModel, type DragLayerMonitorProps, type DropOptions } from '@minoru/react-dnd-treeview'
import { DndProvider } from 'react-dnd'

import { TreeNode } from './tree-node'
import styles from './tree.module.css'
import { useEffect, useState } from 'react'

import { updateCategory } from '../queries'

const ROOT_ID = 'root'

interface CategoryNodeData {
    category: Category
    hasChildren: boolean
}

export const DragPreview = (props: { monitorProps: DragLayerMonitorProps<CategoryNodeData> }) => {
    const item = props.monitorProps.item

    return (
        <Paper elevation={2} sx={{ m: 2, p: 1, display: "inline-flex", pointerEvents: null }}>{item.text}</Paper>
    )
}

const Placeholder = (props: { depth: number }) => {
    const left = props.depth * 24
    return <Divider absolute sx={{ left, borderColor: "#4E97FD", borderBottomWidth: 3 }}></Divider>
}

export default function CategoryTree({ categories }: { categories: Category[] }) {
    const [ treeData, setTreeData ] = useState<NodeModel<CategoryNodeData>[]>([])

    const handleDrop = (_newTree: NodeModel<CategoryNodeData>[], options: DropOptions<CategoryNodeData>) => {
        if (options.dragSourceId === undefined || options.destinationIndex === undefined)
            return

        const formData = new FormData()
        formData.set('parent', options.dropTargetId === ROOT_ID ? 'null' : String(options.dropTargetId))
        const dragSourceIndex = treeData.findIndex((item) => item.id === options.dragSourceId)
        if (options.destinationIndex === treeData.length - 1)
            formData.set('before', '-1')
        else if (options.destinationIndex < dragSourceIndex)
            formData.set('before', String(treeData[options.destinationIndex].id))
        else
            formData.set('before', String(treeData[options.destinationIndex + 1].id))
        updateCategory(options.dragSourceId, {}, formData)
    }

    useEffect(() => {
        const parents = new Set(categories.map(category => category.parent))
        setTreeData(categories.map(category => ({
            id: category.id,
            parent: category.parent ?? ROOT_ID,
            text: category.name,
            droppable: true,
            data: { category, hasChildren: parents.has(category.id) },
        })))
    }, [categories])

    return (
        <Box sx={{ p: 2 }}>
            <DndProvider backend={MultiBackend} options={getBackendOptions()}>
                <Tree
                    tree={treeData}
                    rootId={ROOT_ID}
                    render={(node, { depth, isOpen, onToggle }) => node.data ? (
                        <TreeNode
                            node={node.data.category}
                            hasChildren={node.data.hasChildren}
                            depth={depth}
                            isOpen={isOpen}
                            onToggle={onToggle}
                        />
                    ) : <span>{node.text}</span>}
                    onDrop={handleDrop}
                    sort={false}
                    insertDroppableFirst={false}
                    dragPreviewRender={(monitorProps) => (
                        <DragPreview monitorProps={monitorProps} />
                    )}
                    canDrop={(tree, { dragSource, dropTargetId, dropTarget }) => {
                        if (dragSource?.parent === dropTargetId) {
                            return true
                        }
                    }}
                    dropTargetOffset={5}
                    placeholderRender={(_node, { depth }) => (
                        <Placeholder depth={depth} />
                    )}
                    classes={{
                        draggingSource: styles.draggingSource,
                        placeholder: styles.placeholderContainer
                    }}
                />
            </DndProvider>
        </Box>
    )
}
