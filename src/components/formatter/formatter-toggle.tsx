import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/shadcn'

export default function FormatterToggle({
  id,
  label,
  checked,
  disabled,
  onCheckedChange
}: {
  id: string
  label: string
  checked: boolean
  disabled: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <div className='flex flex-row-reverse items-center gap-x-1 md:flex-row'>
      <Label
        className={cn(
          'text-right text-xs',
          disabled
            ? 'cursor-auto text-muted-foreground select-none'
            : 'cursor-pointer'
        )}
        htmlFor={id}>
        {label}
      </Label>
      <Switch
        id={id}
        aria-label={id}
        className='scale-75 disabled:cursor-auto'
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </div>
  )
}
