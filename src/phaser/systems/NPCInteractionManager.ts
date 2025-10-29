import Phaser from 'phaser';

import { KEY_NPCS } from '@/data/npcs';
import type { DialogueNode, DialogueOption } from '@/types/game';
import type { NPC } from '@/phaser/entities/NPC';

export type DialoguePayload = {
  npcId: string;
  npcName: string;
  text: string;
  options: DialogueOption[];
  selectedIndex: number;
};

export class NPCInteractionManager extends Phaser.Events.EventEmitter {
  private active = false;
  private currentNPC?: NPC;
  private currentNode?: DialogueNode;
  private dialogueMap: Map<string, DialogueNode> = new Map();
  private templateId?: string;
  private selectedIndex = 0;

  constructor() {
    super();
  }

  public beginInteraction(npc: NPC): boolean {
    if (this.active) {
      return false;
    }

    const template = KEY_NPCS[npc.id];
    if (!template || !template.dialogue || template.dialogue.length === 0) {
      return false;
    }

    this.templateId = template.id;
    this.dialogueMap = new Map(template.dialogue.map((node) => [node.id, node]));
    this.currentNPC = npc;
    this.active = true;
    npc.stopMovement();

    this.showNode(template.dialogue[0], true);
    return true;
  }

  public isActive(): boolean {
    return this.active;
  }

  public selectOption(index: number): void {
    if (!this.active || !this.currentNode) {
      return;
    }

    const options = this.currentNode.options ?? [];
    const clampedIndex = Phaser.Math.Clamp(index, 0, Math.max(options.length - 1, 0));
    const option = options[clampedIndex];
    option.action?.();

    if (option.nextId) {
      const nextNode = this.dialogueMap.get(option.nextId);
      if (nextNode) {
        this.selectedIndex = 0;
        this.showNode(nextNode, false);
        return;
      }
    }

    this.endInteraction();
  }

  public moveSelection(offset: number): void {
    if (!this.active || !this.currentNode) {
      return;
    }

    const options = this.currentNode.options ?? [];
    if (options.length === 0) {
      return;
    }

    this.selectedIndex = Phaser.Math.Clamp(this.selectedIndex + offset, 0, options.length - 1);
    const payload = this.buildPayload();
    if (payload) {
      this.emit('dialogue:update', payload);
    }
  }

  public confirmSelection(): void {
    if (!this.active || !this.currentNode) {
      return;
    }
    this.selectOption(this.selectedIndex);
  }

  public close(): void {
    if (!this.active) {
      return;
    }
    this.endInteraction();
  }

  private showNode(node: DialogueNode, initial: boolean): void {
    this.currentNode = node;
    this.selectedIndex = 0;
    const payload = this.buildPayload();
    if (!payload) {
      this.endInteraction();
      return;
    }

    this.emit(initial ? 'dialogue:open' : 'dialogue:update', payload);
  }

  private buildPayload(): DialoguePayload | null {
    if (!this.templateId || !this.currentNode) {
      return null;
    }

    const template = KEY_NPCS[this.templateId];
    if (!template) {
      return null;
    }

    return {
      npcId: template.id,
      npcName: template.name,
      text: this.currentNode.text,
      options: this.currentNode.options ?? [],
      selectedIndex: this.selectedIndex,
    };
  }

  private endInteraction(): void {
    this.active = false;
    this.currentNode = undefined;
    this.dialogueMap.clear();
    this.templateId = undefined;
    this.currentNPC?.resumeBehavior();
    this.currentNPC = undefined;
    this.emit('dialogue:close');
  }
}
